import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

(async () => {
    try {
        const browser = await puppeteer.launch({
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        const filePath = `file://${path.join(__dirname, '23F-3058_A2_Q4_Report.html')}`;
        await page.goto(filePath, { waitUntil: 'networkidle0' });
        await page.pdf({
            path: '23F-3058_A2_Q4_Report.pdf',
            format: 'A4',
            printBackground: true,
            margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' }
        });
        await browser.close();
        console.log("PDF generated successfully.");
    } catch (err) {
        console.error("Error generating PDF:", err);
        process.exit(1);
    }
})();
