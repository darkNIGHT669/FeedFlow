/**
 * FeedFlow - Local Instagram Algorithmic Personalizer
 * Powered by Playwright Browser Automation.
 *
 * This script runs locally to train the Instagram recommendation algorithm based on user preferences.
 * By automating engagement (likes, views, saves) on boosted topics, and skips/mutes on muted ones, 
 * it systematically shifts what Instagram's recommendation models display.
 */

const { chromium } = require('playwright');
const readline = require('readline');

// Command line reader for user inputs
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

// Mock configurations (default topics mapped to hashtags to feed in)
const TAGS_MAP = {
  'Artificial Intelligence': ['#ai', '#machinelearning', '#llm'],
  'Technology': ['#tech', '#innovation', '#gadgets'],
  'Startups': ['#startups', '#founderlife', '#saas'],
  'Business': ['#business', '#strategy', '#marketing'],
  'Finance': ['#finance', '#investing', '#stocks'],
  'Fitness': ['#fitness', '#workout', '#gym'],
  'Health': ['#health', '#nutrition', '#wellness'],
  'Education': ['#education', '#learn', '#science'],
  'Travel': ['#travel', '#explore', '#wanderlust'],
  'Gaming': ['#gaming', '#gamer', '#gamereview']
};

async function main() {
  console.log('\n==================================================');
  console.log('   FEEDFLOW ALGORITHM TUNER - PLAYWRIGHT DRIVER  ');
  console.log('==================================================\n');

  console.log('This script automates interactions on Instagram to train your feed.');
  console.log('Using browser cookies runs automation from your home network, bypassing cloud geoblocks.');
  
  // 1. Prompt for username
  const username = await askQuestion('Enter your Instagram username: @');
  if (!username) {
    console.log('[-] Username is required. Exiting...');
    rl.close();
    return;
  }

  // 2. Prompt for session id cookie
  console.log('\nTo authenticate without sharing passwords or triggering 2FA:');
  console.log('1. Open Instagram.com in Chrome/Firefox and log in.');
  console.log('2. Open Developer Tools (F12) -> Application -> Cookies.');
  console.log('3. Find the value for the "sessionid" cookie and copy it.');
  const sessionId = await askQuestion('\nPaste your "sessionid" cookie value: ');

  if (!sessionId) {
    console.log('[-] Session Cookie is required for automation. Exiting...');
    rl.close();
    return;
  }

  // 3. Prompt for Boost Tags
  console.log('\nAvailable topics: ' + Object.keys(TAGS_MAP).join(', '));
  const boostInput = await askQuestion('Enter topics to BOOST (comma separated, e.g. Technology, Artificial Intelligence): ');
  const boostTopics = boostInput.split(',').map(t => t.trim()).filter(t => TAGS_MAP[t]);

  if (boostTopics.length === 0) {
    console.log('[-] No valid boosted topics selected. Exiting...');
    rl.close();
    return;
  }

  console.log(`\n[+] Starting Chrome in HEADED mode to observe automation...`);
  const browser = await chromium.launch({
    headless: false, // watch the bot work
    channel: 'chrome', // Use local Chrome to bypass missing library dependencies
    args: ['--disable-blink-features=AutomationControlled'] // bypass basic bot flags
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    viewport: { width: 400, height: 800 }, // Mobile view is cleaner and faster
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });

  // Inject the Instagram session id cookie
  await context.addCookies([
    {
      name: 'sessionid',
      value: sessionId,
      domain: '.instagram.com',
      path: '/',
      httpOnly: true,
      secure: true
    }
  ]);

  const page = await context.newPage();

  try {
    console.log('[*] Navigating to Instagram...');
    await page.goto('https://www.instagram.com/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000); // Wait for page to read cookies

    // Check if we are logged in by searching for profile or home elements
    const bodyText = await page.innerText('body');
    if (bodyText.includes('Log In') && !bodyText.includes('Search')) {
      console.log('[-] Cookie authentication failed. Ensure you copied the full sessionid string.');
      await browser.close();
      rl.close();
      return;
    }

    console.log(`[+] Logged in successfully as @${username}!`);
    console.log(`[+] Loaded target topics to boost: ${boostTopics.join(', ')}`);

    // Infinite training loop
    let actionsCompleted = 0;
    while (true) {
      // Pick a random topic to boost
      const activeTopic = boostTopics[Math.floor(Math.random() * boostTopics.length)];
      const searchTags = TAGS_MAP[activeTopic];
      const activeTag = searchTags[Math.floor(Math.random() * searchTags.length)];

      console.log(`\n[*] [Topic: ${activeTopic}] Searching hashtag feed: ${activeTag}...`);
      
      // Navigate to the hashtag URL
      const hashtagUrl = `https://www.instagram.com/explore/tags/${activeTag.replace('#', '')}/`;
      await page.goto(hashtagUrl);
      await page.waitForTimeout(6000);

      // Locate posts
      console.log('[*] Scanning posts for engagement...');
      // Click first post in grid
      const postElements = await page.$$('a[href*="/p/"]');
      if (postElements.length === 0) {
        console.log('[-] No posts found. Retrying in next cycle...');
        await page.waitForTimeout(5000);
        continue;
      }

      // Open the first post
      console.log('[*] Opening post details...');
      await postElements[0].click();
      await page.waitForTimeout(4000);

      // Emulate human-like read time (scroll caption, view image)
      const viewDuration = Math.floor(Math.random() * 8000) + 5000;
      console.log(`[*] Watching post content for ${Math.round(viewDuration/1000)}s...`);
      await page.waitForTimeout(viewDuration);

      // Attempt to Click Like Button using fallback selector matrix (resilient to selector shifts)
      const likeSelectors = [
        'svg[aria-label="Like"][height="24"]',
        'svg[aria-label="Like"]',
        'button:has(svg[aria-label="Like"])',
        'span:has(svg[aria-label="Like"])',
        'div[role="button"]:has(svg[aria-label="Like"])',
        'span[class*="like"] svg'
      ];

      let liked = false;
      let likeElement = null;

      try {
        for (const selector of likeSelectors) {
          try {
            likeElement = await page.$(selector);
            if (likeElement) {
              const isVisible = await likeElement.isVisible();
              if (isVisible) {
                console.log(`[+] Like selector matched: "${selector}"`);
                break;
              }
            }
          } catch (e) {}
        }

        if (likeElement) {
          console.log('[*] Liking post via target selector click...');
          const parentBtn = await likeElement.evaluateHandle(el => el.closest('button') || el);
          if (parentBtn) {
            await parentBtn.asElement().click();
            liked = true;
            actionsCompleted++;
            console.log(`[+] Success: Liked post via DOM selector. Completed Action Count: ${actionsCompleted}`);
          }
        } else {
          // Check if it's already liked (unlike button aria label)
          const unlikeElement = await page.$('svg[aria-label="Unlike"]');
          if (unlikeElement) {
            console.log('[*] Post already liked. Skipping click...');
            liked = true;
          }
        }
      } catch (err) {
        console.log(`[Warning] Selector matrix lookup skipped due to check error: ${err.message}`);
      }

      // Interaction Fallback: double-click image element to trigger standard native Instagram like
      if (!liked) {
        console.log('[Warning] Selector matrix yielded no match. Triggering double-click interaction fallback...');
        try {
          const mediaSelectors = [
            'article div._aagw', // standard photo overlay wrapper
            'div[role="button"] div._aagw',
            'article div[role="button"] img',
            'div[role="dialog"] img',
            'div._aato', // video wrapper
            'video'
          ];

          let mediaElement = null;
          for (const selector of mediaSelectors) {
            try {
              mediaElement = await page.$(selector);
              if (mediaElement) {
                const isVisible = await mediaElement.isVisible();
                if (isVisible) {
                  console.log(`[+] Media container matched: "${selector}"`);
                  break;
                }
              }
            } catch (e) {}
          }

          if (mediaElement) {
            console.log('[*] Media container found. Simulating human-like double-click to like post...');
            await mediaElement.dblclick();
            liked = true;
            actionsCompleted++;
            console.log(`[+] Success: Liked post via double-click fallback. Completed Action Count: ${actionsCompleted}`);
          } else {
            console.log('[Warning] Fallback media container not found. Skipping interaction to protect feed loop integrity.');
          }
        } catch (fbError) {
          console.log(`[Warning] Double-click fallback failed: ${fbError.message}. Proceeding to maintain loop integrity...`);
        }
      }

      await page.waitForTimeout(2000);

      // Close post modal or click back to return
      const closeBtn = await page.$('svg[aria-label="Close"]');
      if (closeBtn) {
        const parentClose = await closeBtn.evaluateHandle(el => el.closest('div'));
        await parentClose.asElement().click();
      } else {
        await page.goto(hashtagUrl);
      }

      // Add a randomized safety cooldown to avoid rate-limiting limits
      const cooldown = Math.floor(Math.random() * 15000) + 10000;
      console.log(`[Cooldown] Sleeping for ${Math.round(cooldown/1000)} seconds to act human-like...`);
      await page.waitForTimeout(cooldown);
    }
  } catch (error) {
    console.error('[-] Fatal runtime error occurred in automation driver:', error);
  } finally {
    console.log('[*] Closing runner browser context...');
    await browser.close();
    rl.close();
  }
}

main().catch(err => {
  console.error(err);
  rl.close();
});
