const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  console.log('📸 Starting Screenshot Automation...');
  
  if (!fs.existsSync('screenshots')) fs.mkdirSync('screenshots');

  const browser = await puppeteer.launch({ 
    headless: "new",
    defaultViewport: { width: 1280, height: 800 } // Narrower viewport
  });
  const page = await browser.newPage();

  // Helper to click by text
  const clickByText = async (tag, text) => {
    await page.evaluate((tag, text) => {
      const elements = [...document.querySelectorAll(tag)];
      const target = elements.find(e => e.textContent.includes(text));
      if (target) target.click();
    }, tag, text);
  };

  try {
    // 1. Login
    console.log('🔐 Logging in...');
    await page.goto('http://localhost:5173/login', { waitUntil: 'domcontentloaded' });
    
    await page.waitForSelector('input[type="text"]');
    await page.type('input[type="text"]', 'demo');
    await page.type('input[type="password"]', 'demo');
    
    await clickByText('button', 'Sign In');
    
    // Wait for the Dashboard header
    await page.waitForSelector('h2.text-4xl'); 
    console.log('✅ Logged in successfully.');

    // 2. Dashboard Screenshot
    await new Promise(r => setTimeout(r, 2000)); // Wait for streak scroll animation
    
    // Scroll streak strip to extreme left
    await page.evaluate(() => {
        const streakContainer = document.querySelector('.overflow-x-auto.hide-scrollbar');
        if (streakContainer) {
            streakContainer.scrollTo({ left: 0, behavior: 'instant' });
        }
    });
    await new Promise(r => setTimeout(r, 500)); // Wait for scroll

    await page.screenshot({ path: 'screenshots/dashboard.png' });
    console.log('🖼️  Captured dashboard.png');

    // 3. Proficiency Chart Screenshot
    // Force click via evaluate
    const clicked = await page.evaluate(() => {
        const btn = document.querySelector('button[title="View Progress Graph"]');
        if (btn) {
            btn.click();
            return true;
        }
        return false;
    });

    if (clicked) {
        console.log('   Clicked chart button...');
        await new Promise(r => setTimeout(r, 2000)); // Fixed wait
        await page.screenshot({ path: 'screenshots/proficiency_chart.png' });
        console.log('🖼️  Captured proficiency_chart.png');
        
        // Close modal
        await page.mouse.click(10, 10); 
        await new Promise(r => setTimeout(r, 500));
    } else {
        console.warn('⚠️ Proficiency badge button not found in DOM.');
    }

    // 3.5 Listening Category
    console.log('Navigating to Listening Lab...');
    await page.evaluate(() => {
        const h3s = [...document.querySelectorAll('h3')];
        const target = h3s.find(el => el.textContent.includes('Listening'));
        if (target) target.click();
    });

    try {
        await page.waitForFunction(() => document.body.textContent.includes('Back to Dashboard'), { timeout: 8000 });
        console.log('✅ Navigated to Listening Lab');
    } catch (e) {
        console.log('Attempting fallback navigation to /category/detrgtk2l');
        await page.goto('http://localhost:5173/category/detrgtk2l', { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 2000));
    }
    
    // Wait for thumbnails
    console.log('⏳ Waiting for video thumbnails...');
    await new Promise(r => setTimeout(r, 3000));
    
    await page.screenshot({ path: 'screenshots/listening_lab.png' });
    console.log('🖼️  Captured listening_lab.png');
    
    // Go Back
    await clickByText('button', 'Back to Dashboard');
    await page.waitForSelector('h2.text-4xl'); 
    await new Promise(r => setTimeout(r, 1000));

    // 3.6 Shadowing Category
    console.log('Navigating to Shadowing Lab...');
    await page.evaluate(() => {
        const h3s = [...document.querySelectorAll('h3')];
        const target = h3s.find(el => el.textContent.includes('Shadowing'));
        if (target) target.click();
    });

    try {
        await page.waitForFunction(() => document.body.textContent.includes('Back to Dashboard'), { timeout: 8000 });
        console.log('✅ Navigated to Shadowing Lab');
    } catch (e) {
        console.log('Attempting fallback navigation to /category/abs3e8atq');
        await page.goto('http://localhost:5173/category/abs3e8atq', { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 2000));
    }
    
    // Wait for thumbnails
    console.log('⏳ Waiting for video thumbnails...');
    await new Promise(r => setTimeout(r, 3000));
    
    await page.screenshot({ path: 'screenshots/shadowing_lab.png' });
    console.log('🖼️  Captured shadowing_lab.png');
    
    // Go Back
    await clickByText('button', 'Back to Dashboard');
    await page.waitForSelector('h2.text-4xl'); 
    await new Promise(r => setTimeout(r, 1000));

    // 4. Speaking Lab (Voice Diary)
    console.log('Navigating to Speaking Lab...');
    
    // Click the H3 directly. React events bubble.
    await page.evaluate(() => {
        const h3s = [...document.querySelectorAll('h3')];
        const target = h3s.find(el => el.textContent.includes('Voice Diary'));
        if (target) target.click();
    });

    // Wait for AudioRecorder
    try {
        await page.waitForFunction(() => document.body.textContent.includes('Record your thoughts'), { timeout: 8000 });
        console.log('✅ Navigated to Speaking Lab');
    } catch (e) {
        console.log('Attempting fallback navigation to /category/p3o855ueh');
        await page.goto('http://localhost:5173/category/p3o855ueh', { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 2000));
    }
    
    // Expand Feedback
    console.log('⏳ Expanding AI Feedback...');
    await page.evaluate(() => {
         // The feedback is inside an "AI Feedback" button/header
         const buttons = [...document.querySelectorAll('button')];
         // Find the button inside the entry card that expands details.
         // In AudioRecorder, it's: 
         // <button onClick={() => setExpandedFeedbackId...}> <h4>... AI Feedback</h4> ... </button>
         // So we look for the button containing the H4 with "AI Feedback"
         const targetBtn = buttons.find(b => b.textContent.includes('AI Feedback'));
         if (targetBtn) targetBtn.click();
    });
    await new Promise(r => setTimeout(r, 2000));

    await page.screenshot({ path: 'screenshots/speaking_lab.png' });
    console.log('🖼️  Captured speaking_lab.png');

    // --- Speaking Modes ---
    console.log('📸 Capturing Speaking Modes...');
    
    // 1. Describe Image
    await clickByText('button', 'Describe Image');
    console.log('   - Switched to Describe Image');
    // Wait for "Generating..." to disappear or image to appear
    await new Promise(r => setTimeout(r, 4000)); // Allow time for image gen/load
    await page.screenshot({ path: 'screenshots/speaking_image.png' });
    console.log('   -> Captured speaking_image.png');

    // 2. Random Topic
    await clickByText('button', 'Random Topic');
    console.log('   - Switched to Random Topic');
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: 'screenshots/speaking_topic.png' });
    console.log('   -> Captured speaking_topic.png');

    // 3. Interview Q
    await clickByText('button', 'Interview Q');
    console.log('   - Switched to Interview Q');
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: 'screenshots/speaking_interview.png' });
    console.log('   -> Captured speaking_interview.png');
    
    // Go Back
    await clickByText('button', 'Back to Dashboard');
    await page.waitForSelector('h2.text-4xl'); 
    await new Promise(r => setTimeout(r, 1000));

    // 5. Writing Studio (Daily Reflection)
    console.log('Navigating to Writing Studio...');
    await page.evaluate(() => {
        const h3s = [...document.querySelectorAll('h3')];
        const target = h3s.find(el => el.textContent.includes('Daily Reflection'));
        if (target) target.click();
    });

    try {
        await page.waitForFunction(() => document.body.textContent.includes('Journal your progress'), { timeout: 8000 });
    } catch (e) {
         console.log('Attempting fallback navigation to /category/fe5a644or');
         await page.goto('http://localhost:5173/category/fe5a644or', { waitUntil: 'networkidle0' });
         await new Promise(r => setTimeout(r, 2000));
    }

    // Expand Feedback
    console.log('⏳ Expanding AI Feedback...');
    await page.evaluate(() => {
         const buttons = [...document.querySelectorAll('button')];
         const targetBtn = buttons.find(b => b.textContent.includes('AI Feedback'));
         if (targetBtn) targetBtn.click();
    });
    await new Promise(r => setTimeout(r, 2000));

    await page.screenshot({ path: 'screenshots/writing_studio.png' });
    console.log('🖼️  Captured writing_studio.png');

    // --- Writing Modes ---
    console.log('📸 Capturing Writing Modes...');

    // 1. Describe Image
    await clickByText('button', 'Describe Image');
    console.log('   - Switched to Describe Image');
    await new Promise(r => setTimeout(r, 4000));
    await page.screenshot({ path: 'screenshots/writing_image.png' });
    console.log('   -> Captured writing_image.png');

    // 2. Random Topic
    await clickByText('button', 'Random Topic');
    console.log('   - Switched to Random Topic');
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: 'screenshots/writing_topic.png' });
    console.log('   -> Captured writing_topic.png');

    // 3. Interview Q
    await clickByText('button', 'Interview Q');
    console.log('   - Switched to Interview Q');
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: 'screenshots/writing_interview.png' });
    console.log('   -> Captured writing_interview.png');

  } catch (error) {
    console.error('❌ Error capturing screenshots:', error);
  } finally {
    await browser.close();
    console.log('✨ Done.');
  }
})();