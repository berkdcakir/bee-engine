module parallel::engine {

    use std::vector;

    use sui::object::{Self, UID};

    use sui::tx_context::{Self as tx_context, TxContext};

    use sui::coin::{Self as CoinModule, Coin};

    use sui::sui::SUI;

    use sui::transfer;

    use sui::event;



    use parallel::staking;



    /// Global sistem konfigürasyonu

    public struct Config has key, store {

        id: UID,

        owner: address,          // fee ve yönetim sahibi

        fee_bps: u64,            // 10000 baz puan = %100, örn: 50 = %0.5

        total_batches: u64,      // kaç batch çalıştı

        total_transfers: u64,    // toplam gönderim sayısı

        total_staked: u64,       // stake edilen toplam miktar

    }



    /// Sistem hazinesi, batch transfer ve stake buradan yapılır

    public struct Treasury has key, store {

        id: UID,

        balance: Coin<SUI>,

    }



    /// Batch çalıştığında emit edeceğimiz event (istatistik için)

    public struct BatchEvent has copy, drop, store {

        batch_id: u64,

        transfers: u64,

        total_amount: u64,

        staked_amount: u64,

        fee_amount: u64,

    }



    const E_NOT_OWNER: u64 = 1;

    const E_LENGTH_MISMATCH: u64 = 2;

    const E_INSUFFICIENT_FUNDS: u64 = 3;



    /// ------------------------------------------------------------------------

    /// Init

    /// ------------------------------------------------------------------------



    /// One-time witness type for init
    public struct ENGINE has drop {}

    /// Init function (called automatically on module publish)
    fun init(_witness: ENGINE, _ctx: &mut TxContext) {
        // Boş bırakabiliriz, setup için setup fonksiyonu kullanılıyor
    }

    /// Sistemi ayağa kaldır: Config + Treasury oluştur, owner'a ver.

    public entry fun setup(

        owner: address,

        fee_bps: u64,

        ctx: &mut TxContext,

    ) {

        let config = Config {

            id: object::new(ctx),

            owner,

            fee_bps,

            total_batches: 0,

            total_transfers: 0,

            total_staked: 0,

        };



        let treasury = Treasury {

            id: object::new(ctx),

            balance: CoinModule::zero<SUI>(ctx),

        };



        // Owner'a owned object olarak veriyoruz

        transfer::public_transfer(config, owner);

        transfer::public_transfer(treasury, owner);

    }



    /// ------------------------------------------------------------------------

    /// İç helper'lar

    /// ------------------------------------------------------------------------



    /// Sadece owner bazı fonksiyonları kullanabilsin istiyorsak

    fun assert_owner(config: &Config, signer_addr: address) {

        assert!(signer_addr == config.owner, E_NOT_OWNER);

    }



    /// ------------------------------------------------------------------------

    /// Hazineyi fonlama / tekil çekim

    /// ------------------------------------------------------------------------



    /// Treasury'e SUI deposit et (örneğin owner veya başka biri, fonlama için)

    public entry fun deposit_treasury(

        _config: &mut Config,

        treasury: &mut Treasury,

        funds: Coin<SUI>,

    ) {

        CoinModule::join(&mut treasury.balance, funds);

    }



    /// Owner'ın tekil çekim yapması için basit bir fonksiyon

    public entry fun withdraw_from_treasury(

        config: &mut Config,

        treasury: &mut Treasury,

        amount: u64,

        recipient: address,

        ctx: &mut TxContext,

    ) {

        let signer_addr = tx_context::sender(ctx);

        assert_owner(config, signer_addr);



        let available = CoinModule::value(&treasury.balance);

        assert!(available >= amount, E_INSUFFICIENT_FUNDS);



        let coin = CoinModule::split(&mut treasury.balance, amount, ctx);

        transfer::public_transfer(coin, recipient);

    }



    /// ------------------------------------------------------------------------

    /// Sadece batch transfer (stake yok)

    /// ------------------------------------------------------------------------



    public entry fun batch_transfer_from_treasury(

        config: &mut Config,

        treasury: &mut Treasury,

        recipients: vector<address>,

        amounts: vector<u64>,

        ctx: &mut TxContext,

    ) {

        let len_rec = vector::length(&recipients);

        let len_amt = vector::length(&amounts);

        assert!(len_rec == len_amt, E_LENGTH_MISMATCH);



        let mut i = 0;

        let mut total: u64 = 0;

        while (i < len_amt) {

            let amt_ref = vector::borrow(&amounts, i);

            let amt = *amt_ref;

            total = total + amt;

            i = i + 1;

        };



        let available = CoinModule::value(&treasury.balance);

        assert!(available >= total, E_INSUFFICIENT_FUNDS);



        // Kullanıcılara gidecek havuz

        let mut send_pool = CoinModule::split(&mut treasury.balance, total, ctx);



        let mut j = 0;

        while (j < len_rec) {

            let amt_ref = vector::borrow(&amounts, j);

            let amt = *amt_ref;

            let to_ref = vector::borrow(&recipients, j);

            let to = *to_ref;



            let coin_i = CoinModule::split(&mut send_pool, amt, ctx);

            transfer::public_transfer(coin_i, to);



            j = j + 1;

        };



        // send_pool burada 0 olmalı; istersen destroy_zero ile sıfırları yok edebilirsin

        CoinModule::destroy_zero(send_pool);



        config.total_batches = config.total_batches + 1;

        config.total_transfers = config.total_transfers + len_rec;

        // total_staked burada değişmiyor

    }



    /// ------------------------------------------------------------------------

    /// Asıl Şov: Batch + Stake + Fee tek tx içinde

    /// ------------------------------------------------------------------------



    /// Tek entry:

    /// - Treasury'den çoklu kullanıcıya ödeme

    /// - Aynı anda stake pool'a gönderim

    /// - Owner'a fee ödeme

    /// - Config ve pool istatistiklerini güncelle

    /// - Event emit et

    public entry fun execute_batch_with_stake(

        config: &mut Config,

        treasury: &mut Treasury,

        pool: &mut staking::StakePool,

        recipients: vector<address>,

        amounts: vector<u64>,

        stake_ratio_bps: u64,   // Örn: 3000 = %30

        ctx: &mut TxContext,

    ) {

        let len_rec = vector::length(&recipients);

        let len_amt = vector::length(&amounts);

        assert!(len_rec == len_amt, E_LENGTH_MISMATCH);



        // 1) Toplam miktarı hesapla

        let mut i = 0;

        let mut total: u64 = 0;

        while (i < len_amt) {

            let amt_ref = vector::borrow(&amounts, i);

            let amt = *amt_ref;

            total = total + amt;

            i = i + 1;

        };



        // 2) Fee ve stake miktarını hesapla

        let fee_amount = total * config.fee_bps / 10_000;

        let stake_amount = total * stake_ratio_bps / 10_000;



        let need = total + fee_amount + stake_amount;

        let available = CoinModule::value(&treasury.balance);

        assert!(available >= need, E_INSUFFICIENT_FUNDS);



        // 3) Treasury'den coin'leri split et:

        //    - fee için

        //    - stake için

        //    - kullanıcı ödemeleri için

        let fee_coin = CoinModule::split(&mut treasury.balance, fee_amount, ctx);

        let stake_coin = CoinModule::split(&mut treasury.balance, stake_amount, ctx);

        let mut send_pool = CoinModule::split(&mut treasury.balance, total, ctx);



        // 4) Fee'yi owner'a gönder

        transfer::public_transfer(fee_coin, config.owner);



        // 5) Stake pool'a gönder

        staking::stake_from_treasury(pool, stake_coin);



        // 6) Kullanıcı ödemelerini dağıt

        let mut j = 0;

        while (j < len_rec) {

            let amt_ref = vector::borrow(&amounts, j);

            let amt = *amt_ref;

            let to_ref = vector::borrow(&recipients, j);

            let to = *to_ref;



            let coin_i = CoinModule::split(&mut send_pool, amt, ctx);

            transfer::public_transfer(coin_i, to);



            j = j + 1;

        };



        // Kullanıma ayrılmış coin tamamen dağıtılmış olmalı

        CoinModule::destroy_zero(send_pool);



        // 7) İstatistikleri güncelle

        config.total_batches = config.total_batches + 1;

        config.total_transfers = config.total_transfers + len_rec;

        config.total_staked = config.total_staked + stake_amount;

        // Not: pool.total_staked zaten stake_from_treasury içinde güncelleniyor



        // 8) Event emit et

        let batch_id = config.total_batches;

        let evt = BatchEvent {

            batch_id,

            transfers: len_rec,

            total_amount: total,

            staked_amount: stake_amount,

            fee_amount,

        };

        event::emit(evt);

    }

    /// ------------------------------------------------------------------------

    /// TESTLER (unit test)

    /// ------------------------------------------------------------------------

    #[test_only]

    use std::unit_test::assert_eq;


    #[test_only]

    fun destroy_treasury_for_testing(treasury: Treasury) {

        let Treasury { id, balance } = treasury;

        object::delete(id);

        CoinModule::burn_for_testing(balance);

    }

    #[test_only]

    fun destroy_config_for_testing(config: Config) {

        let Config { id, owner: _, fee_bps: _, total_batches: _, total_transfers: _, total_staked: _ } = config;

        object::delete(id);

    }


    #[test]

    fun test_batch_transfer_from_treasury_basic() {

        // Basit senaryo:

        // - Treasury'de 1_000_000 SUI var

        // - 2 adrese toplam 300 SUI gönderiyoruz

        // - total_batches ve total_transfers güncelleniyor

        let ctx = &mut tx_context::dummy();

        let owner = @0x1;

        let mut config = Config {

            id: object::new(ctx),

            owner,

            fee_bps: 50,                 // %0.5 (bu fonksiyonda kullanılmıyor)

            total_batches: 0,

            total_transfers: 0,

            total_staked: 0,

        };

        let mut treasury = Treasury {

            id: object::new(ctx),

            balance: CoinModule::mint_for_testing<SUI>(1_000_000, ctx),

        };

        let recipients = vector[owner, @0x2];

        let amounts = vector[100, 200]; // toplam 300

        batch_transfer_from_treasury(

            &mut config,

            &mut treasury,

            recipients,

            amounts,

            ctx,

        );

        // İstatistikler

        assert_eq!(config.total_batches, 1);

        assert_eq!(config.total_transfers, 2);

        // Treasury'de kalan bakiye

        let remaining = CoinModule::value(&treasury.balance);

        assert_eq!(remaining, 1_000_000 - 300);

        // Test sonunda struct'ları transfer et (test-only cleanup)

        transfer::public_transfer(config, owner);

        transfer::public_transfer(treasury, owner);

    }

    #[test]

    fun test_execute_batch_with_stake_basic() {

        // Senaryo:

        // - Treasury'de 1_000_000 SUI

        // - 2 adrese 100 + 200 = 300 SUI dağıt

        // - fee_bps = 50 (%0.5)

        // - stake_ratio_bps = 3000 (%30)

        //

        // Beklenen:

        // - total = 300

        // - fee_amount = 300 * 50 / 10000 = 1

        // - stake_amount = 300 * 3000 / 10000 = 90

        // - need = 391, treasury'de 1_000_000 - 391 kalmalı

        // - pool.balance ve pool.total_staked = 90

        // - config.total_batches = 1, total_transfers = 2, total_staked = 90

        let ctx = &mut tx_context::dummy();

        let owner = @0x1;

        let mut config = Config {

            id: object::new(ctx),

            owner,

            fee_bps: 50, // %0.5

            total_batches: 0,

            total_transfers: 0,

            total_staked: 0,

        };

        let mut treasury = Treasury {

            id: object::new(ctx),

            balance: CoinModule::mint_for_testing<SUI>(1_000_000, ctx),

        };

        // Test için pool oluşturuyoruz

        let mut pool = staking::create_pool_for_testing(owner, 1_000, ctx);

        let recipients = vector[owner, @0x2];

        let amounts = vector[100, 200];

        let stake_ratio_bps = 3_000; // %30

        execute_batch_with_stake(

            &mut config,

            &mut treasury,

            &mut pool,

            recipients,

            amounts,

            stake_ratio_bps,

            ctx,

        );

        // Beklenen değerler

        let total: u64 = 300;

        let fee_amount = total * config.fee_bps / 10_000;        // 1

        let stake_amount = total * stake_ratio_bps / 10_000;     // 90

        let need = total + fee_amount + stake_amount;            // 391

        // Treasury bakiyesi

        let remaining = CoinModule::value(&treasury.balance);

        assert_eq!(remaining, 1_000_000 - need);

        // Pool bakiyesi ve total_staked

        let pool_balance = staking::get_pool_balance_for_testing(&pool);

        assert_eq!(pool_balance, stake_amount);

        let pool_total_staked = staking::get_pool_total_staked_for_testing(&pool);

        assert_eq!(pool_total_staked, stake_amount);

        // Config istatistikler

        assert_eq!(config.total_batches, 1);

        assert_eq!(config.total_transfers, 2);

        assert_eq!(config.total_staked, stake_amount);

        // Test sonunda struct'ları transfer et (test-only cleanup)

        transfer::public_transfer(config, owner);

        transfer::public_transfer(treasury, owner);

        transfer::public_transfer(pool, owner);

    }

    #[test]

    #[expected_failure(abort_code = parallel::engine::E_INSUFFICIENT_FUNDS)]

    fun test_execute_batch_with_stake_insufficient_funds_abort() {

        // Treasury'yi bilerek yetersiz bırakıyoruz: hata fırlatması gerekiyor.

        // Not: Abort olacağı için struct'lar zaten kullanılmayacak, ama compiler bunu bilmiyor.

        // Bu yüzden struct'ları oluşturup abort olacağı için zaten destroy edilemeyecek.

        let ctx = &mut tx_context::dummy();

        let owner = @0x1;

        let mut config = Config {

            id: object::new(ctx),

            owner,

            fee_bps: 50,

            total_batches: 0,

            total_transfers: 0,

            total_staked: 0,

        };

        // Sadece 100 SUI koyuyoruz; yetmeyecek.

        // total = 100, fee = 0, stake = 30, need = 130 > 100

        let mut treasury = Treasury {

            id: object::new(ctx),

            balance: CoinModule::mint_for_testing<SUI>(100, ctx),

        };

        let mut pool = staking::create_pool_for_testing(owner, 1_000, ctx);

        let recipients = vector[owner];

        let amounts = vector[100];

        let stake_ratio_bps = 3_000;

        // Bu çağrı E_INSUFFICIENT_FUNDS ile abort etmeli.

        // Abort olacağı için struct'lar zaten kullanılmayacak.

        execute_batch_with_stake(

            &mut config,

            &mut treasury,

            &mut pool,

            recipients,

            amounts,

            stake_ratio_bps,

            ctx,

        );

        // Buraya asla gelinmez (abort olur), ama compiler için struct'ları destroy ediyoruz

        destroy_config_for_testing(config);

        destroy_treasury_for_testing(treasury);

        staking::destroy_pool_for_testing(pool);

    }

}

