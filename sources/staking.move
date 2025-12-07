module parallel::staking {

    use sui::object::{Self, UID};

    use sui::tx_context::{Self as tx_context, TxContext};

    use sui::coin::{Self as CoinModule, Coin};

    use sui::sui::SUI;

    use sui::transfer;



    public struct StakePool has key, store {

        id: UID,

        owner: address,

        reward_rate_bps: u64,   // gösteriş için; hesaplama yapmasak da olur

        total_staked: u64,

        balance: Coin<SUI>,     // pool'da tutulan SUI miktarı

    }



    const E_NOT_OWNER: u64 = 1;

    const E_ZERO_AMOUNT: u64 = 2;

    const E_INSUFFICIENT_FUNDS: u64 = 3;



    /// ------------------------------------------------------------------------

    /// Init

    /// ------------------------------------------------------------------------



    /// One-time witness type for init
    public struct STAKING has drop {}

    /// Init function (called automatically on module publish)
    fun init(_witness: STAKING, _ctx: &mut TxContext) {
        // Boş bırakabiliriz, setup için init_pool kullanılıyor
    }

    /// Tek bir stake pool oluştur, owner'a ver.

    public entry fun init_pool(

        owner: address,

        reward_rate_bps: u64,

        ctx: &mut TxContext,

    ) {

        let pool = StakePool {

            id: object::new(ctx),

            owner,

            reward_rate_bps,

            total_staked: 0,

            balance: CoinModule::zero<SUI>(ctx),

        };



        transfer::public_transfer(pool, owner);

    }



    fun assert_owner(pool: &StakePool, signer_addr: address) {

        assert!(signer_addr == pool.owner, E_NOT_OWNER);

    }



    /// ------------------------------------------------------------------------

    /// Treasury'den stake etme

    /// ------------------------------------------------------------------------



    /// Engine modülünden stake edilen SUI buraya gelir.

    /// Burada TÜM stake'ler pool'ın içinde tutuluyor; kullanıcı bazlı split yok.

    public fun stake_from_treasury(

        pool: &mut StakePool,

        coins: Coin<SUI>,

    ) {

        let amount = CoinModule::value(&coins);

        assert!(amount > 0, E_ZERO_AMOUNT);



        pool.total_staked = pool.total_staked + amount;



        // Pool'daki mevcut balance ile birleştir

        CoinModule::join(&mut pool.balance, coins);

    }



    /// (Opsiyonel) Owner'ın pool'dan çekim yapması; demo için gerekirse

    public entry fun withdraw_from_pool(

        pool: &mut StakePool,

        amount: u64,

        recipient: address,

        ctx: &mut TxContext,

    ) {

        let signer_addr = tx_context::sender(ctx);

        assert_owner(pool, signer_addr);



        let available = CoinModule::value(&pool.balance);

        assert!(available >= amount, E_INSUFFICIENT_FUNDS);



        let coin = CoinModule::split(&mut pool.balance, amount, ctx);

        pool.total_staked = pool.total_staked - amount;

        transfer::public_transfer(coin, recipient);

    }

    /// ------------------------------------------------------------------------

    /// TESTLER (unit test)

    /// ------------------------------------------------------------------------

    #[test_only]

    use std::unit_test::assert_eq;

    #[test_only]

    public fun create_pool_for_testing(

        owner: address,

        reward_rate_bps: u64,

        ctx: &mut TxContext,

    ): StakePool {

        StakePool {

            id: object::new(ctx),

            owner,

            reward_rate_bps,

            total_staked: 0,

            balance: CoinModule::zero<SUI>(ctx),

        }

    }

    #[test_only]

    public fun get_pool_balance_for_testing(pool: &StakePool): u64 {

        CoinModule::value(&pool.balance)

    }

    #[test_only]

    public fun get_pool_total_staked_for_testing(pool: &StakePool): u64 {

        pool.total_staked

    }

    #[test_only]

    public fun destroy_pool_for_testing(pool: StakePool) {

        let StakePool { id, owner: _, reward_rate_bps: _, total_staked: _, balance } = pool;

        object::delete(id);

        CoinModule::burn_for_testing(balance);

    }

    #[test]

    fun test_stake_from_treasury_updates_pool() {

        let ctx = &mut tx_context::dummy();

        let owner = @0x1;

        let mut pool = StakePool {

            id: object::new(ctx),

            owner,

            reward_rate_bps: 1_000,

            total_staked: 0,

            balance: CoinModule::zero<SUI>(ctx),

        };

        // 500 SUI stake ediyoruz

        let coins = CoinModule::mint_for_testing<SUI>(500, ctx);

        stake_from_treasury(&mut pool, coins);

        let pool_balance = CoinModule::value(&pool.balance);

        assert_eq!(pool_balance, 500);

        assert_eq!(pool.total_staked, 500);

        // Test sonunda struct'ı transfer et (test-only cleanup)

        transfer::public_transfer(pool, owner);

    }

}

