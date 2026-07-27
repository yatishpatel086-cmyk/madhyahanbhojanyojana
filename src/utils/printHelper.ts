export const triggerPrint = (elementId?: string) => {
  try {
    // 1. If a specific section elementId is provided, scroll to it
    if (elementId) {
      const element = document.getElementById(elementId);
      if (element) {
        element.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }

    // 2. Ensure current window is focused before invoking print
    window.focus();

    // 3. Trigger native print dialog
    setTimeout(() => {
      try {
        window.print();
      } catch (err) {
        console.warn('Direct window.print() failed, opening print window...', err);
        openPrintFallbackWindow(elementId);
      }
    }, 50);

  } catch (err) {
    console.error('Printing error:', err);
    openPrintFallbackWindow(elementId);
  }
};

const openPrintFallbackWindow = (elementId?: string) => {
  try {
    let contentHtml = '';
    if (elementId) {
      const el = document.getElementById(elementId);
      if (el) contentHtml = el.innerHTML;
    }
    
    if (!contentHtml) {
      const mainEl = document.querySelector('main');
      if (mainEl) {
        contentHtml = mainEl.innerHTML;
      } else {
        contentHtml = document.body.innerHTML;
      }
    }

    // Clone existing document styles
    const styleElements = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map(s => s.outerHTML)
      .join('\n');

    const printWin = window.open('', '_blank', 'width=950,height=800');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(`
        <!DOCTYPE html>
        <html lang="gu">
          <head>
            <meta charset="UTF-8">
            <title>PM POSHAN MDM Report - Print</title>
            ${styleElements}
            <style>
              @page {
                size: A4 portrait;
                margin: 8mm;
              }
              body {
                background: #ffffff !important;
                color: #000000 !important;
                font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                padding: 12px;
                margin: 0;
              }
              button, .no-print, .print\\:hidden {
                display: none !important;
              }
              table {
                width: 100% !important;
                border-collapse: collapse !important;
              }
              th, td {
                border: 1px solid #000000 !important;
              }
            </style>
          </head>
          <body>
            <div>
              ${contentHtml}
            </div>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.focus();
                  window.print();
                }, 200);
              };
            </script>
          </body>
        </html>
      `);
      printWin.document.close();
    } else {
      alert('પ્રિન્ટ મોડ માટે Ctrl + P (અથવા Cmd + P) દબાવો.');
    }
  } catch (e) {
    console.error('Fallback print window error:', e);
    alert('પ્રિન્ટ કરવા માટે તમારી કીબોર્ડ પર Ctrl + P શોર્ટકટ વાપરો.');
  }
};
