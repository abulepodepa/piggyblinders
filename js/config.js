/* Piggy Blinders — Robinhood Chain (4663), priced in native ETH.
   CONTRACT stays empty until the deploy step writes it; every read guards on
   that and the UI shows an honest "not deployed" state instead of fake numbers. */
const CONFIG = {
  CHAIN_ID: 4663,
  CHAIN_NAME: "Robinhood Chain",
  RPCS: [
    "https://rpc.mainnet.chain.robinhood.com",
    "https://robinhood-rpc.publicnode.com",
  ],
  EXPLORER: "https://explorer.mainnet.chain.robinhood.com",
  CURRENCY: "ETH",
  CURRENCY_DP: 6,

  CONTRACT: "0xd1da84b085228bbc928d93634bff64a7df1c0f92",   /* deployed on Robinhood Chain 4663 */
  MAX_SUPPLY: 10000,
  MAX_PER_TX: 20,
  PRICE_START: "80000000000000",   /* 0.00008 ETH */
  PRICE_STEP: "80000000000000",    /* +0.00008 ETH per epoch */
  EPOCH_SIZE: 2000,
  EPOCHS: 5,
  HOLDER_SHARE_BPS: 6000,
  TREASURY_SHARE_BPS: 4000,

  TIERS: {
    Common:    { share: "39%", color: "#aaaeba" },
    Uncommon:  { share: "32%", color: "#6ed682" },
    Rare:      { share: "15%", color: "#56a0f6" },
    Epic:      { share: "8%",  color: "#b078fa" },
    Legendary: { share: "4%",  color: "#ff963c" },
    Mythical:  { share: "2%",  color: "#f5c21a" },
  },

  ABI: [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function totalSupply() view returns (uint256)",
    "function MAX_SUPPLY() view returns (uint256)",
    "function MAX_PER_TX() view returns (uint256)",
    "function priceFor(address wallet, uint256 count) view returns (uint256)",
    "function unitPrice() view returns (uint256)",
    "function currentEpoch() view returns (uint8)",
    "function saleFacts() view returns (uint256 supply, uint256 maxSupply, uint256 mined, uint256 price, uint256 epoch, uint256 epochSize, bool open)",
    "function launchAnchor() view returns (bytes32)",
    "function targetDifficulty() view returns (uint256)",
    "function computeHash(address miner, uint256 nonce, bytes32 anchor) pure returns (bytes32)",
    "function mine(uint256 nonce, uint256 count) payable",
    "function mineFree(uint256 nonce, uint256 count)",
    "function wlQuota(address who) view returns (uint256)",
    "function WL_ALLOCATION() view returns (uint256)",
    "function paidMinted() view returns (uint256)",
    "function pendingOf(uint256[] tokenIds) view returns (uint256)",
    "function pendingYield(uint256 tokenId) view returns (uint256)",
    "function claim(uint256[] tokenIds)",
    "function claimAll()",
    "function claimVault() returns (uint256)",
    "function claimTreasury() returns (uint256)",
    "function treasuryBalance() view returns (uint256)",
    "function accruedToHolders() view returns (uint256)",
    "function balanceOf(address holder) view returns (uint256)",
    "function ownerOf(uint256 tokenId) view returns (address)",
    "function tokenURI(uint256 tokenId) view returns (string)",
    "function baseURI() view returns (string)",
    "event Mined(address indexed miner, uint256 indexed tokenId, uint256 paid, bytes32 workHash)",
    "event YieldClaimed(address indexed holder, uint256 indexed tokenId, uint256 amount)",
    "event FreeMinted(address indexed to, uint256 count, uint256 remaining)",
    "event VaultClaimed(address indexed to, uint256 paid)",
    "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
    "error BatchTooLarge()",
    "error SupplyExhausted()",
    "error WorkOverTarget()",
    "error ProofAlreadyUsed()",
    "error WrongPayment()",
    "error PaymentFailed()",
    "error NotOwner()",
    "error NotTokenOwner()",
    "error NothingToClaim()",
    "error UnsafeRecipient()",
    "error FreeQuotaExceeded()",
  ],
};

if (typeof module !== "undefined") module.exports = { CONFIG };
