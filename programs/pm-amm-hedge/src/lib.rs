use anchor_lang::prelude::*;

declare_id!("PrPd2pmAMMHedge1111111111111111111111111111");

/// PerpPredict Edge v3.0 — Solana Anchor Reference Program
/// Anchors leveraged perpetual event-hedge commitments on-chain via PDA vaults
/// and tracks Dynamic Paradigm pm-AMM pool liquidity parameters (L0, expiry_ts, fee_bps).
#[program]
pub mod pm_amm_hedge {
    use super::*;

    /// Initializes a Dynamic Paradigm pm-AMM prediction pool PDA for a binary macro/crypto catalyst.
    pub fn initialize_pm_amm_pool(
        ctx: Context<InitializePmAmmPool>,
        market_seed: [u8; 32],
        liquidity_l0_usd_e6: u64,
        expiry_ts: i64,
        fee_bps: u16,
    ) -> Result<()> {
        require!(liquidity_l0_usd_e6 >= 100_000_000, HedgeError::LiquidityTooLow);
        require!(fee_bps <= 500, HedgeError::FeeOutOfRange);
        let clock = Clock::get()?;
        require!(expiry_ts > clock.unix_timestamp, HedgeError::ExpiredCatalyst);

        let pool = &mut ctx.accounts.pool;
        pool.authority = ctx.accounts.authority.key();
        pool.market_seed = market_seed;
        pool.liquidity_l0_usd_e6 = liquidity_l0_usd_e6;
        pool.created_ts = clock.unix_timestamp;
        pool.expiry_ts = expiry_ts;
        pool.fee_bps = fee_bps;
        pool.yes_prob_bps = 5000;
        pool.total_hedged_notional_usd_e6 = 0;
        pool.bump = ctx.bumps.pool;

        emit!(PmAmmPoolInitialized {
            pool: pool.key(),
            authority: pool.authority,
            liquidity_l0_usd_e6,
            expiry_ts,
            fee_bps,
        });
        Ok(())
    }

    /// Commits a trader's Perp x Prediction Event-Hedge plan on-chain (PDA keyed by trader + pool).
    pub fn commit_event_hedge(
        ctx: Context<CommitEventHedge>,
        perp_symbol: String,
        is_long: bool,
        collateral_usd_e6: u64,
        leverage_x: u8,
        hedge_outcome_yes: bool,
        hedge_shares_e6: u64,
        hedge_cost_usd_e6: u64,
        liq_price_usd_e6: u64,
    ) -> Result<()> {
        require!(perp_symbol.len() >= 2 && perp_symbol.len() <= 12, HedgeError::InvalidSymbol);
        require!(leverage_x >= 1 && leverage_x <= 50, HedgeError::InvalidLeverage);
        require!(collateral_usd_e6 > 0 && hedge_shares_e6 > 0, HedgeError::ZeroAmount);

        let clock = Clock::get()?;
        let pool = &mut ctx.accounts.pool;
        require!(clock.unix_timestamp < pool.expiry_ts, HedgeError::ExpiredCatalyst);

        // Compute dynamic L(t) = L0 * sqrt((T - t) / (T - t0)) using integer sqrt approximation
        let total_span = (pool.expiry_ts - pool.created_ts).max(1) as u128;
        let remaining = (pool.expiry_ts - clock.unix_timestamp).max(1) as u128;
        let tau_bps = ((remaining * 10_000) / total_span).min(10_000) as u64;
        let sqrt_tau_bps = isqrt(tau_bps * 10_000); // scaled to 10_000
        let effective_l_e6 = ((pool.liquidity_l0_usd_e6 as u128) * (sqrt_tau_bps as u128) / 10_000) as u64;

        let commitment = &mut ctx.accounts.commitment;
        commitment.trader = ctx.accounts.trader.key();
        commitment.pool = pool.key();
        commitment.perp_symbol = perp_symbol.clone();
        commitment.is_long = is_long;
        commitment.collateral_usd_e6 = collateral_usd_e6;
        commitment.leverage_x = leverage_x;
        commitment.hedge_outcome_yes = hedge_outcome_yes;
        commitment.hedge_shares_e6 = hedge_shares_e6;
        commitment.hedge_cost_usd_e6 = hedge_cost_usd_e6;
        commitment.liq_price_usd_e6 = liq_price_usd_e6;
        commitment.effective_l_e6 = effective_l_e6;
        commitment.committed_ts = clock.unix_timestamp;
        commitment.bump = ctx.bumps.commitment;

        pool.total_hedged_notional_usd_e6 = pool
            .total_hedged_notional_usd_e6
            .saturating_add(collateral_usd_e6.saturating_mul(leverage_x as u64));

        emit!(EventHedgeCommitted {
            trader: commitment.trader,
            pool: pool.key(),
            perp_symbol,
            is_long,
            leverage_x,
            hedge_outcome_yes,
            hedge_shares_e6,
            effective_l_e6,
            committed_ts: clock.unix_timestamp,
        });
        Ok(())
    }
}

fn isqrt(n: u64) -> u64 {
    if n < 2 {
        return n;
    }
    let mut x = n / 2;
    let mut y = (x + n / x) / 2;
    while y < x {
        x = y;
        y = (x + n / x) / 2;
    }
    x
}

#[derive(Accounts)]
#[instruction(market_seed: [u8; 32])]
pub struct InitializePmAmmPool<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(
        init,
        payer = authority,
        space = 8 + PmAmmPool::INIT_SPACE,
        seeds = [b"pm-amm-pool", market_seed.as_ref()],
        bump
    )]
    pub pool: Account<'info, PmAmmPool>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CommitEventHedge<'info> {
    #[account(mut)]
    pub trader: Signer<'info>,
    #[account(mut)]
    pub pool: Account<'info, PmAmmPool>,
    #[account(
        init_if_needed,
        payer = trader,
        space = 8 + HedgeCommitment::INIT_SPACE,
        seeds = [b"hedge-commit", trader.key().as_ref(), pool.key().as_ref()],
        bump
    )]
    pub commitment: Account<'info, HedgeCommitment>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct PmAmmPool {
    pub authority: Pubkey,
    pub market_seed: [u8; 32],
    pub liquidity_l0_usd_e6: u64,
    pub created_ts: i64,
    pub expiry_ts: i64,
    pub fee_bps: u16,
    pub yes_prob_bps: u16,
    pub total_hedged_notional_usd_e6: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct HedgeCommitment {
    pub trader: Pubkey,
    pub pool: Pubkey,
    #[max_len(12)]
    pub perp_symbol: String,
    pub is_long: bool,
    pub collateral_usd_e6: u64,
    pub leverage_x: u8,
    pub hedge_outcome_yes: bool,
    pub hedge_shares_e6: u64,
    pub hedge_cost_usd_e6: u64,
    pub liq_price_usd_e6: u64,
    pub effective_l_e6: u64,
    pub committed_ts: i64,
    pub bump: u8,
}

#[event]
pub struct PmAmmPoolInitialized {
    pub pool: Pubkey,
    pub authority: Pubkey,
    pub liquidity_l0_usd_e6: u64,
    pub expiry_ts: i64,
    pub fee_bps: u16,
}

#[event]
pub struct EventHedgeCommitted {
    pub trader: Pubkey,
    pub pool: Pubkey,
    pub perp_symbol: String,
    pub is_long: bool,
    pub leverage_x: u8,
    pub hedge_outcome_yes: bool,
    pub hedge_shares_e6: u64,
    pub effective_l_e6: u64,
    pub committed_ts: i64,
}

#[error_code]
pub enum HedgeError {
    #[msg("Initial pm-AMM liquidity must be >= 100 USDC")]
    LiquidityTooLow,
    #[msg("Swap fee bps must be <= 500 (5%)")]
    FeeOutOfRange,
    #[msg("Catalyst window has already expired")]
    ExpiredCatalyst,
    #[msg("Invalid perpetual symbol")]
    InvalidSymbol,
    #[msg("Leverage must be between 1x and 50x")]
    InvalidLeverage,
    #[msg("Collateral and hedge shares must be > 0")]
    ZeroAmount,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_isqrt_accuracy() {
        assert_eq!(isqrt(0), 0);
        assert_eq!(isqrt(1), 1);
        assert_eq!(isqrt(10_000 * 10_000), 10_000);
        assert_eq!(isqrt(2_500 * 10_000), 5_000);
        assert_eq!(isqrt(5_000 * 10_000), 7_071);
    }

    #[test]
    fn test_dynamic_pm_amm_liquidity_decay_invariant() {
        let l0: u64 = 25_000_000_000; // $25,000 USDC (e6)
        // Half time remaining (tau = 5000 bps) -> L(t) = L0 * sqrt(0.5) ~= 0.7071 * L0
        let sqrt_tau = isqrt(5_000 * 10_000);
        let eff_l = ((l0 as u128) * (sqrt_tau as u128) / 10_000) as u64;
        assert!(eff_l >= 17_670_000_000 && eff_l <= 17_685_000_000);
    }
}
