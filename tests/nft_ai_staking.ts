import * as anchor from "@project-serum/anchor";
import { Program } from "@project-serum/anchor";
import { NftAiStaking } from "../target/types/nft_ai_staking";
import { expect } from "chai";

describe("nft-ai-staking", () => {
  // Configure the client to use the local cluster
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.NftAiStaking as Program<NftAiStaking>;

  it("Creates a staking pool", async () => {
    // Add your test here
    const poolId = "test_pool_1";
    
    // Generate a keypair for the new pool account
    const poolKeypair = anchor.web3.Keypair.generate();
    
    // Get the user's wallet
    const user = anchor.getProvider().wallet.publicKey;
    
    // Execute the instruction
    await program.methods
      .initializePool(poolId)
      .accounts({
        pool: poolKeypair.publicKey,
        authority: user,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([poolKeypair])
      .rpc();

    // Fetch the created pool account
    const poolAccount = await program.account.stakingPool.fetch(poolKeypair.publicKey);
    
    // Verify the pool was created correctly
    expect(poolAccount.id).to.equal(poolId);
    expect(poolAccount.authority.equals(user)).to.be.true;
    expect(poolAccount.totalStaked).to.equal(new anchor.BN(0));
    
    console.log("Pool created with ID:", poolAccount.id.toString());
  });

  it("Stakes an NFT", async () => {
    // This test would require additional setup for tokens and accounts
    console.log("Staking test requires additional setup");
  });

  it("Unstakes an NFT", async () => {
    // This test would require additional setup for tokens and accounts
    console.log("Unstaking test requires additional setup");
  });
});