(function(){
      // elements
      const balanceEl = document.getElementById('balance');
      const amtEl = document.getElementById('amount');
      const pinEl = document.getElementById('pin');
      const msgEl = document.getElementById('msg');
      const btnW = document.getElementById('btnWithdraw');
      const btnD = document.getElementById('btnDeposit');

      // modal elements
      const overlay = document.getElementById('overlay');
      const rType = document.getElementById('r-type');
      const rAmount = document.getElementById('r-amount');
      const rBalance = document.getElementById('r-balance');
      const rTime = document.getElementById('r-time');
      const btnClose = document.getElementById('btnClose');
      const btnPrint = document.getElementById('btnPrint');

      // state
      let balance = 10000;
      const demoPin = '1234';

      // helpers
      function showMsg(text, ok){
        msgEl.textContent = text;
        msgEl.style.color = ok ? '#4ade80' : '#f87171';
      }
      function updateBalance(){
        balanceEl.textContent = 'Rs. ' + balance.toLocaleString();
      }
      function formatRs(n){
        return 'Rs. ' + Number(n).toLocaleString();
      }
      function validate(){
        const a = Number(amtEl.value);
        if (!a || a <= 0) { showMsg('Enter valid amount.'); return null; }
        if (!/^[0-9]{4}$/.test(pinEl.value)) { showMsg('Enter 4-digit PIN.'); return null; }
        if (pinEl.value !== demoPin) { showMsg('Incorrect PIN.'); return null; }
        return a;
      }

      // modal functions
      function openReceipt(type, amount){
        rType.textContent = type;
        rAmount.textContent = formatRs(amount);
        rBalance.textContent = formatRs(balance);
        rTime.textContent = new Date().toLocaleString();
        overlay.classList.add('show');
        overlay.setAttribute('aria-hidden', 'false');

        // focus close for accessibility
        btnClose.focus();
      }
      function closeReceipt(){
        overlay.classList.remove('show');
        overlay.setAttribute('aria-hidden', 'true');
      }

      // button logic
      btnW.addEventListener('click', () => {
        const a = validate(); if (a === null) return;
        if (a > balance) { showMsg('Insufficient balance.'); return; }
        balance -= a; updateBalance();
        showMsg('Withdraw successful!', true);
        openReceipt('Withdraw', a);
        amtEl.value = ''; pinEl.value = '';
      });

      btnD.addEventListener('click', () => {
        const a = validate(); if (a === null) return;
        balance += a; updateBalance();
        showMsg('Deposit successful!', true);
        openReceipt('Deposit', a);
        amtEl.value = ''; pinEl.value = '';
      });

      // keyboard: Enter in PIN triggers withdraw (convenience)
      pinEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') btnW.click();
      });

      // modal handlers
      btnClose.addEventListener('click', closeReceipt);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeReceipt(); // click outside to close
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('show')) closeReceipt();
      });

      // print (uses window.print but prints only the modal content via small popup window)
      btnPrint.addEventListener('click', () => {
        // prepare plain receipt HTML for printing
        const html = `
          <html>
            <head>
              <title>Receipt</title>
              <style>
                body{font-family:Arial,Helvetica,sans-serif;color:#000;padding:16px;}
                .r{max-width:300px;margin:0 auto;font-size:14px;}
                .r h3{text-align:center;margin-bottom:6px;}
                .row{display:flex;justify-content:space-between;padding:6px 0;border-top:1px dashed #ddd}
                .row:first-child{border-top:0}
              </style>
            </head>
            <body>
              <div class="r">
                <h3>Successful Transaction</h3>
                <div class="row"><div>Type</div><div>${rType.textContent}</div></div>
                <div class="row"><div>Amount</div><div>${rAmount.textContent}</div></div>
                <div class="row"><div>Balance</div><div>${rBalance.textContent}</div></div>
                <div class="row"><div>Time</div><div>${rTime.textContent}</div></div>
                <p style="text-align:center;margin-top:12px;font-size:12px;color:#666">This is a demo receipt</p>
              </div>
            </body>
          </html>
        `;
        const w = window.open('', '_blank', 'width=400,height=600');
        if (w) {
          w.document.open();
          w.document.write(html);
          w.document.close();
          w.focus();
          // wait a tiny moment then print
          setTimeout(() => { w.print(); }, 250);
        } else {
          alert('Pop-up blocked. Allow pop-ups to use print.');
        }
      });

      // initialize
      updateBalance();
    })();