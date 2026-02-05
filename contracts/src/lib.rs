use anchor_lang::prelude::*;
use anchor_spl::token::{Token, TokenAccount};
use anchor_spl::associated_token::AssociatedToken;

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

#[program]
pub mod nft_ai_staking {
    use super::*;

    pub fn initialize_pool(ctx: Context<InitializePool>, pool_id: String) -> Result<()> {
        let pool = &mut ctx.accounts.pool;
        pool.id = pool_id;
        pool.total_staked = 0;
        pool.authority = ctx.accounts.authority.key();
        Ok(())
    }

    pub fn stake_nft(ctx: Context<StakeNft>, nft_amount: u64) -> Result<()> {
        let user_stake = &mut ctx.accounts.user_stake;
        user_stake.owner = ctx.accounts.owner.key();
        user_stake.nft_mint = ctx.accounts.nft_mint.key();
        user_stake.stake_time = Clock::get()?.unix_timestamp;
        user_stake.amount = nft_amount;
        
        // Transfer NFT to stake account
        let cpi_ctx = CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            anchor_spl::token::Transfer {
                from: ctx.accounts.nft_source.to_account_info(),
                to: ctx.accounts.nft_destination.to_account_info(),
                authority: ctx.accounts.owner.to_account_info(),
            },
        );
        anchor_spl::token::transfer(cpi_ctx, nft_amount)?;
        
        // Update pool stats
        let pool = &mut ctx.accounts.pool;
        pool.total_staked += 1;
        
        emit!(NftStakedEvent {
            owner: ctx.accounts.owner.key(),
            nft_mint: ctx.accounts.nft_mint.key(),
            amount: nft_amount,
        });
        
        Ok(())
    }

    pub fn unstake_nft(ctx: Context<UnstakeNft>) -> Result<()> {
        // Verify stake duration and calculate rewards
        let current_time = Clock::get()?.unix_timestamp;
        let stake_duration = current_time - ctx.accounts.user_stake.stake_time;
        
        // Calculate rewards based on stake duration and NFT rarity
        let reward_amount = calculate_reward(
            ctx.accounts.user_stake.amount,
            stake_duration,
            ctx.accounts.nft_metadata.rarity_score
        )?;
        
        // Transfer NFT back to user
        let cpi_ctx = CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            anchor_spl::token::Transfer {
                from: ctx.accounts.nft_source.to_account_info(),
                to: ctx.accounts.nft_destination.to_account_info(),
                authority: ctx.accounts.pool_authority.to_account_info(),
            },
        );
        
        // Close user stake account
        ctx.accounts.user_stake.close(ctx.accounts.owner.to_account_info())?;
        
        // Update pool stats
        let pool = &mut ctx.accounts.pool;
        pool.total_staked -= 1;
        
        emit!(NftUnstakedEvent {
            owner: ctx.accounts.owner.key(),
            nft_mint: ctx.accounts.nft_mint.key(),
            reward_amount,
        });
        
        Ok(())
    }

    pub fn claim_rewards(ctx: Context<ClaimRewards>) -> Result<()> {
        let current_time = Clock grinding_time = current_time - ctx.accounts.user_stake.stake_time;
        let reward_amount = calculate_reward(
            ctx.accounts.user_stake.amount,
            stake_duration,
            ctx.accounts.nft_metadata.rarity_score
        )?;
        
        // Transfer rewards to user
        // (Implementation would include token transfer logic)
        
        ctx.accounts.user_stake.last_claim_time = current_time;
        
        emit!(RewardsClaimedEvent {
            owner: ctx.accounts.owner.key(),
            reward_amount,
        });
        
        Ok(())
    }

    fn calculate_reward(amount: u64, duration: i64, rarity_score: u8) -> Result<u64> {
        // AI-powered reward calculation based on NFT attributes
        let base_reward = amount * (duration as u64 / 86400); // Per day
        let rarity_multiplier = (rarity_score as u64 + 100) as f64 / 100.0;
        Ok((base_reward as f64 * rarity_multiplier) as u64)
    }
}

#[derive(Accounts)]
pub struct InitializePool<'info> {
    #[account(init, payer = authority, space = 8 + 32 + 8 + 32)]
    pub pool: Account<'info, StakingPool>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct StakeNft<'info> {
    #[account(mut)]
    pub pool: Account<'info, StakingPool>,
    #[account(
        init_if_needed,
        payer = owner,
        space = 8 + 32 + 32 + 8 + 8 + 1,
        seeds = [b"user_stake", owner.key().as_ref(), nft_mint.key().as_ref()],
        bump
    )]
    pub user_stake: Account<'info, UserStake>,
    #[account(mut)]
    pub nft_source: Account<'info, TokenAccount>,
    #[account(mut)]
    pub nft_destination: Account<'info, TokenAccount>,
    /// CHECK: NFT mint account
    pub nft_mint: AccountInfo<'info>,
    /// CHECK: NFT metadata account
    pub nft_metadata: AccountInfo<'info>,
    #[account(mut)]
    pub owner: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UnstakeNft<'info> {
    #[account(mut)]
    pub pool: Account<'info, StakingPool>,
    #[account(
        mut,
        close = owner,
        seeds = [b"user_stake", owner.key().as_ref(), nft_mint.key().as_ref()],
        bump
    )]
    pub user_stake: Account<'info, UserStake>,
    /// CHECK: NFT mint account
    pub nft_mint: AccountInfo<'info>,
    /// CHECK: NFT metadata account
    pub nft_metadata: AccountInfo<'info>,
    #[account(mut)]
    pub nft_source: Account<'info, TokenAccount>,
    #[account(mut)]
    pub nft_destination: Account<'info, TokenAccount>,
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(seeds = [b"pool_auth", pool.key().as_ref()], bump)]
    pub pool_authority: AccountInfo<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ClaimRewards<'info> {
    #[account(mut)]
    pub user_stake: Account<'info, UserStake>,
    #[account(mut)]
    pub owner: Signer<'info>,
    /// CHECK: NFT metadata account
    pub nft_metadata: AccountInfo<'info>,
    pub token_program: Program<'info, Token>,
}

#[account]
pub struct StakingPool {
    pub id: String,
    pub total_staked: u64,
    pub authority: Pubkey,
}

#[account]
pub struct UserStake {
    pub owner: Pubkey,
    pub nft_mint: Pubkey,
    pub stake_time: i64,
    pub last_claim_time: i64,
    pub amount: u64,
}

#[event]
pub struct NftStakedEvent {
    pub owner: Pubkey,
    pub nft_mint: Pubkey,
    pub amount: u64,
}

#[event]
pub struct NftUnstakedEvent {
    pub owner: Pubkey,
    pub nft_mint: Pubkey,
    pub reward_amount: u64,
}

#[event]
pub struct RewardsClaimedEvent {
    pub owner: Pubkey,
    pub reward_amount: u64,
}