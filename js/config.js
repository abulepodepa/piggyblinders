/* Piggy Blinders — BNB Chain (56).
   CONTRACT stays empty until the deploy step writes it; every read guards on
   that and the UI shows an honest "not deployed" state instead of fake numbers. */
const CONFIG = {
  CHAIN_ID: 56,
  CHAIN_NAME: "BNB Smart Chain",
  RPCS: [
    "https://bsc-dataseed.binance.org",
    "https://bsc-rpc.publicnode.com",
    "https://bsc-dataseed1.defibit.io",
  ],

  CONTRACT: "",          /* filled by the deploy step */
  USDT: "0x55d398326f99059fF775485246999027B3197955",  /* BSC-USD, 18 decimals */
  USDT_DECIMALS: 18,
  MAX_SUPPLY: 10000,
  MAX_PER_TX: 20,
  PRICE_START: "250000000000000000",     /* 0.25 USDT */
  PRICE_STEP: "250000000000000000",      /* +0.25 per epoch */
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
        "function saleFacts() view returns (uint256 supply, uint256 maxSupply, uint256 mined, uint256 price, uint256 epoch, uint256 epochSize, address paymentToken, bool open)",
    "function currentEpoch() view returns (uint8)",
    "function unitPrice() view returns (uint256)",
    "function claimVault() returns (uint256)",
    "function claimTreasury() returns (uint256)",
    "function accruedToHolders() view returns (uint256)",
    "function vaultWithdrawnTotal() view returns (uint256)",
    "function treasuryBalance() view returns (uint256)",
    "event VaultClaimed(address indexed to, uint256 paid)",
    "function launchAnchor() view returns (bytes32)",
    "function targetDifficulty() view returns (uint256)",
    "function computeHash(address miner, uint256 nonce, bytes32 anchor) pure returns (bytes32)",
    "function mine(uint256 nonce, uint256 count)",
    "function mineFree(uint256 nonce, uint256 count)",
    "function wlQuota(address who) view returns (uint256)",
    "function WL_ALLOCATION() view returns (uint256)",
    "function paidMinted() view returns (uint256)",
    "event FreeMinted(address indexed to, uint256 count, uint256 remaining)",
    "function pendingOf(uint256[] tokenIds) view returns (uint256)",
    "function pendingYield(uint256 tokenId) view returns (uint256)",
    "function claim(uint256[] tokenIds)",
    "function claimAll()",
    "function balanceOf(address holder) view returns (uint256)",
    "function ownerOf(uint256 tokenId) view returns (address)",
    "function tokenURI(uint256 tokenId) view returns (string)",
    "function baseURI() view returns (string)",
    "event Mined(address indexed miner, uint256 indexed tokenId, uint256 paid, bytes32 workHash)",
    "event YieldClaimed(address indexed holder, uint256 indexed tokenId, uint256 amount)",
    "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
    "error BatchTooLarge()",
    "error SupplyExhausted()",
    "error WorkOverTarget()",
    "error ProofAlreadyUsed()",
    "error PaymentFailed()",
    "error NotTokenOwner()",
    "error NothingToClaim()",
    "error UnsafeRecipient()",
    "error FreeQuotaExceeded()",
  ],
  USDT_ABI: [
    "function balanceOf(address owner) view returns (uint256)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function approve(address spender, uint256 amount) returns (bool)",
  ],
};

if (typeof module !== "undefined") module.exports = { CONFIG };
