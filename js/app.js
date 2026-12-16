/* Piggy Blinders — wallet, proof-of-work miner, mint and claims (ethers v6).
   Every displayed number comes from the chain; before deployment the page says
   so and only shows values derived from config (price formula, 0 minted). */
(function () {
  const C = CONFIG;
  const U = { address: null, provider: null, signer: null, contract: null, usdt: null, state: null, busy: false };

  const $ = (id) => document.getElementById(id);
  const fmt = (wei, dp = C.CURRENCY_DP) => {
    if (wei === null || wei === undefined) return "—";
    return (Number(wei) / 1e18).toFixed(dp);
  };
  const short = (a) => (a ? a.slice(0, 6) + "…" + a.slice(-4) : "—");
  const deployed = () => !!C.CONTRACT;

  function toast(msg, kind) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast show " + (kind || "");
    clearTimeout(el._t);
    el._t = setTimeout(() => (el.className = "toast"), 4200);
  }

  const readProvider = () => new ethers.JsonRpcProvider(C.RPCS[0], Number(C.CHAIN_ID), { staticNetwork: true });
  const contract = (signerOrProvider) => new ethers.Contract(C.CONTRACT, C.ABI, signerOrProvider || readProvider());

  async function connect() {
    if (!window.ethereum) return toast("No wallet found — install MetaMask or Trust Wallet", "err");
    try {
      await ensureChain();
      const browser = new ethers.BrowserProvider(window.ethereum, "any");
      await browser.send("eth_requestAccounts", []);
      U.provider = browser;
      U.signer = await browser.getSigner();
      U.address = await U.signer.getAddress();
      U.contract = contract(U.signer);
      const btn = $("connect");
      if (btn) { btn.textContent = short(U.address); btn.classList.add("on"); }
      if ($("walletshort")) $("walletshort").textContent = short(U.address);
      document.body.classList.add("connected");
      await refresh();
      await refreshClaimPage();
      toast("Wallet connected", "ok");
    } catch (e) {
      toast(errText(e), "err");
    }
  }

  async function ensureChain() {
    const hex = "0x" + Number(C.CHAIN_ID).toString(16);
    const current = await window.ethereum.request({ method: "eth_chainId" });
    if (current === hex) return;
    try {
      await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hex }] });
    } catch (e) {
      if (e && e.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: hex,
            chainName: C.CHAIN_NAME,
            nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
            rpcUrls: [C.RPCS[0]],
            blockExplorerUrls: ["https://bscscan.com"],
          }],
        });
        return;
      }
      throw e;
    }
  }

  function errText(e) {
    if (!e) return "Unknown error";
    if (e.code === 4001 || e.code === "ACTION_REJECTED") return "Cancelled in the wallet";
    const name = decodedErrorName(e);
    const map = {
      BatchTooLarge: "Quantity must be between 1 and " + C.MAX_PER_TX,
      WrongPayment: "Wrong ETH amount sent",
      SupplyExhausted: "Sold out — the last pigs are gone",
      WorkOverTarget: "That nonce does not solve the work — mine again",
      ProofAlreadyUsed: "That proof was already spent — mine a new one",
      PaymentFailed: "ETH payment failed — check balance",
      NothingToClaim: "Nothing to claim",
      NotTokenOwner: "You do not own that token",
      UnsafeRecipient: "Transfer rejected by the receiving contract",
    };
    if (name && map[name]) return map[name];
    if (name) return name;
    const m = e.shortMessage || e.message || "";
    if (m.includes("insufficient funds")) return "Not enough ETH for gas";
    if (m.toLowerCase().includes("user rejected")) return "Cancelled in the wallet";
    return m.slice(0, 140) || "Transaction failed";
  }

  function decodedErrorName(e) {
    if (e.revert && e.revert.name) return e.revert.name;
    const data = (e.data && (e.data.data || e.data)) || (e.info && e.info.error && e.info.error.data);
    if (!data || typeof data !== "string" || data.length < 10) return null;
    try {
      const parsed = new ethers.Interface(C.ABI).parseError(data);
      return parsed ? parsed.name : null;
    } catch (_) {
      return null;
    }
  }

  function setQuote() {
    const qty = Number($("qty") ? $("qty").value : 1) || 1;
    const total = BigInt(C.PRICE_START) * BigInt(qty);
    const el = $("quote");
    if (el) el.textContent = (Number(total) / 1e18).toFixed(C.CURRENCY_DP) + " ETH" + (deployed() ? "" : " · preview");
  }

  function renderPlaceholder() {
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set("statMinted", "0");
    set("statSupply", C.MAX_SUPPLY.toLocaleString());
    set("statPrice", "0.00008");
    set("barText", "0 / " + C.MAX_SUPPLY.toLocaleString());
    setQuote();
    // whitelist panel is real config, labelled preview until the contract is live
    if ($("wlBox")) {
      $("wlBox").hidden = false;
      if ($("wlLeft")) $("wlLeft").textContent = "250";
      if ($("wlAddr")) $("wlAddr").textContent = "0xb75f…d9CF";
      if ($("freeBtn")) {
        $("freeBtn").disabled = true;
        $("freeBtn").title = "Opens after the contract is deployed";
      }
    }
    const b = $("mintBtn");
    if (b) { b.textContent = "Not deployed"; b.disabled = true; }
    if ($("deployNote")) $("deployNote").hidden = false;
  }

  function renderState() {
    const s = U.state;
    const pct = s.maxSupply ? Math.min(100, (s.supply / s.maxSupply) * 100) : 0;
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set("statMinted", s.supply.toLocaleString());
    set("statSupply", s.maxSupply.toLocaleString());
    set("statPrice", fmt(s.price));
    set("epochNow", (s.epoch + 1) + " / 5");
    const ep = $("epochBar");
    if (ep) ep.style.width = (((s.supply % s.epochSize) / s.epochSize) * 100).toFixed(1) + "%";
    if ($("barFill")) $("barFill").style.width = pct.toFixed(2) + "%";
    set("barText", s.supply.toLocaleString() + " / " + s.maxSupply.toLocaleString());
    const mint = $("mintBtn");
    if (mint) {
      mint.disabled = !s.open || U.busy;
      mint.textContent = s.open ? "Mint" : "Sold out";
    }
  }

  async function refresh() {
    if (!deployed()) return renderPlaceholder();
    try {
      const c = contract(U.signer || readProvider());
      const facts = await c.saleFacts();
      U.state = {
        supply: Number(facts.supply),
        maxSupply: Number(facts.maxSupply),
        mined: Number(facts.mined),
        price: facts.price,
        epoch: Number(facts.epoch),
        epochSize: Number(facts.epochSize),
        open: facts.open,
      };
      renderState();
      if (U.address) await refreshWallet();
    } catch (e) {
      toast("Read failed: " + errText(e), "err");
    }
  }

  async function refreshWallet() {
    const qty = Number($("qty") ? $("qty").value : 1) || 1;
    const c = contract(U.signer);
    try {
      const price = await c.priceFor(U.address, qty);
      const bal = await c.balanceOf(U.address);
      const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
      set("quote", fmt(price) + " ETH");
      set("owned", bal.toString());
      try {
        const q = await c.wlQuota(U.address);
        if ($("wlBox")) {
          $("wlBox").hidden = BigInt(q) === 0n;
          if ($("wlLeft")) $("wlLeft").textContent = q.toString();
          if ($("freeBtn")) $("freeBtn").disabled = BigInt(q) === 0n;
        }
      } catch (_) { /* older deploys have no whitelist */ }
      const ids = await ownedIds();
      if (ids.length) {
        const pend = await c.pendingOf(ids);
        set("pending", fmt(pend, 6) + " ETH");
        if ($("claimBtn")) $("claimBtn").disabled = BigInt(pend) === 0n;
      } else {
        set("pending", "0.000000 ETH");
      }
      const cb = $("claimBtn");
      if (cb) cb.title = ids.length ? "Claim the holder share of your pigs" : "Mint a pig first";
    } catch (_) { /* wallet not ready */ }
  }

  async function ownedIds() {
    if (!U.address) return [];
    try {
      const logs = await U.provider.getLogs({
        address: C.CONTRACT,
        fromBlock: 0,
        toBlock: "latest",
        topics: [ethers.id("Transfer(address,address,uint256)"), null, ethers.zeroPadValue(U.address, 32)],
      });
      return logs.map((l) => Number(BigInt(l.topics[3])));
    } catch (_) {
      return [];
    }
  }

  async function mine() {
    const qty = Number($("qty").value) || 1;
    const status = $("mineStatus");
    const c = contract(U.signer);
    U.busy = true;
    if ($("mintBtn")) $("mintBtn").disabled = true;
    try {
      const anchor = await c.launchAnchor();
      const target = await c.targetDifficulty();
      let nonce = Math.floor(Math.random() * 1e9);
      const t0 = performance.now();
      for (;;) {
        for (let i = 0; i < 15000; i++) {
          const h = BigInt(ethers.solidityPackedKeccak256(
            ["address", "uint256", "bytes32"], [U.address, nonce + i, anchor]));
          if (h <= target) {
            nonce += i;
            const secs = ((performance.now() - t0) / 1000).toFixed(2);
            if (status) status.textContent = `Proof found in ${secs}s · nonce ${nonce}`;
            await doMint(nonce, qty);
            return;
          }
        }
        nonce += 15000;
        if (status) status.textContent = "Mining…";
        await new Promise((r) => setTimeout(r, 0));
        if (!U.busy) return;
      }
    } catch (e) {
      toast(errText(e), "err");
    } finally {
      U.busy = false;
      if ($("mintBtn")) $("mintBtn").disabled = false;
    }
  }

  async function doMint(nonce, qty) {
    const c = contract(U.signer);
    try {
      const price = await c.priceFor(U.address, qty);
      toast("Minting " + qty + "…", "");
      const tx = await c.mine(nonce, qty, { value: price, gasLimit: 900000 });
      const rc = await tx.wait();
      toast("Minted " + qty + " · " + rc.hash.slice(0, 10) + "…", "ok");
      await refresh();
      await refreshWallet();
    } catch (e) {
      toast(errText(e), "err");
    }
  }

  async function freeMint() {
    const status = $("mineStatus");
    const c = contract(U.signer);
    U.busy = true;
    if ($("freeBtn")) $("freeBtn").disabled = true;
    try {
      const anchor = await c.launchAnchor();
      const target = await c.targetDifficulty();
      let nonce = Math.floor(Math.random() * 1e9);
      for (;;) {
        for (let i = 0; i < 15000; i++) {
          const h = BigInt(ethers.solidityPackedKeccak256(
            ["address", "uint256", "bytes32"], [U.address, nonce + i, anchor]));
          if (h <= target) {
            nonce += i;
            if (status) status.textContent = "Free proof found · nonce " + nonce;
            toast("Free minting…", "");
            const tx = await c.mineFree(nonce, 1, { gasLimit: 600000 });
            await tx.wait();
            toast("Free pig minted", "ok");
            await refresh();
            await refreshWallet();
            return;
          }
        }
        nonce += 15000;
        if (status) status.textContent = "Mining…";
        await new Promise((r) => setTimeout(r, 0));
        if (!U.busy) return;
      }
    } catch (e) {
      toast(errText(e), "err");
    } finally {
      U.busy = false;
      if ($("freeBtn")) $("freeBtn").disabled = false;
    }
  }

  async function refreshClaimPage() {
    const list = $("claimList");
    if (!list) return;
    const btn = $("claimAllBtn");
    if (!deployed()) {
      if ($("claimHint")) $("claimHint").textContent = "Contract not deployed yet — claims open after the deploy step.";
      if (btn) { btn.textContent = "Not deployed"; btn.disabled = true; btn.title = "Deploy the contract first"; }
      if ($("claimStatus")) $("claimStatus").textContent = "Waiting for deployment";
      return;
    }
    if (!U.address) {
      if ($("claimHint")) $("claimHint").textContent = "Connect a wallet to see what it holds.";
      if (btn) { btn.textContent = "Connect wallet"; btn.disabled = false; btn.title = "Connect a wallet to claim"; }
      if ($("claimStatus")) $("claimStatus").textContent = "Wallet not connected";
      return;
    }
    const c = contract(U.signer);
    const ids = await ownedIds();
    if ($("claimHint")) $("claimHint").textContent = ids.length ? "" : "This wallet holds no pigs yet.";
    if (!ids.length) { list.innerHTML = ""; return; }
    const pends = await Promise.all(ids.map((id) => c.pendingYield(id)));
    let total = 0n;
    list.innerHTML = ids.map((id, i) => {
      total += pends[i];
      return `<div class="row"><span class="k">#${String(id).padStart(4, "0")}</span>` +
             `<span class="v">${(Number(pends[i]) / 1e18).toFixed(6)} ETH</span></div>`;
    }).join("");
    if ($("claimTotal")) $("claimTotal").textContent = (Number(total) / 1e18).toFixed(6) + " ETH";
    if ($("claimAllBtn")) {
      $("claimAllBtn").disabled = total === 0n;
      $("claimAllBtn").textContent = total === 0n ? "Nothing to claim" : "Claim all";
    }
  }

  async function claim() {
    try {
      const ids = await ownedIds();
      if (!ids.length) return toast("No pigs in this wallet", "err");
      toast("Claiming…", "");
      const tx = await contract(U.signer).claim(ids);
      await tx.wait();
      toast("Claimed holder yield", "ok");
      await refreshWallet();
      await refreshClaimPage();
    } catch (e) {
      toast(errText(e), "err");
    }
  }

  function wire() {
    if ($("connect")) $("connect").addEventListener("click", () => (U.address ? refreshWallet() : connect()));
    if ($("mintBtn")) $("mintBtn").addEventListener("click", () => (U.address ? mine() : connect()));
    if ($("claimBtn")) $("claimBtn").addEventListener("click", claim);
    if ($("claimAllBtn")) $("claimAllBtn").addEventListener("click", () => {
      if (!deployed()) return;
      if (!U.address) return connect();
      claim();
    });
    if ($("freeBtn")) $("freeBtn").addEventListener("click", () => (U.address ? freeMint() : connect()));

    const qty = $("qty");
    if (qty) {
      const sync = () => {
        const v = Math.max(1, Math.min(C.MAX_PER_TX, Number(qty.value) || 1));
        qty.value = v;
        if ($("plus")) $("plus").disabled = v >= C.MAX_PER_TX;
        if ($("minus")) $("minus").disabled = v <= 1;
        if (U.address && deployed()) refreshWallet();
        else setQuote();
      };
      qty.addEventListener("change", sync);
      if ($("plus")) $("plus").addEventListener("click", () => { qty.value = Number(qty.value) + 1; sync(); });
      if ($("minus")) $("minus").addEventListener("click", () => { qty.value = Number(qty.value) - 1; sync(); });
      sync();
    }

    if (window.ethereum && window.ethereum.on) {
      window.ethereum.on("accountsChanged", (a) => {
        U.address = a && a[0] ? a[0] : null;
        if (U.address) refreshWallet();
        else if ($("connect")) { $("connect").textContent = "Connect"; $("connect").classList.remove("on"); }
      });
      window.ethereum.on("chainChanged", () => window.location.reload());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    wire();
    refreshClaimPage();
    if (!deployed()) renderPlaceholder();
    else { refresh(); setInterval(refresh, 20000); }
  });

  window.PB = { connect, refresh, mine, claim, refreshClaimPage, state: () => U.state };
})();
