
require('dotenv').config({ path: '.env.local' });
const { db: firestore } = require('./services/firebase');
const crypto = require('crypto');

// Re-implement hashing since it's not exported from api/index.js
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const USER_ID = 'demo_user_id';
const USERNAME = 'demo';
const PASSWORD = 'demo';

// Mock Data Source (Subset from constants.ts to simulate real content)
const MOCK_TOPICS = [
  "My favorite childhood memory.", "The most delicious meal I’ve ever had.",
  "A book that deeply influenced me.", "The best trip I ever took.",
  "A hobby I would love to pick up.", "My biggest fear and how I deal with it.",
  "A time I felt truly proud of myself.", "If I could live anywhere in the world...",
  "My dream job.", "A skill I am currently trying to master.",
  "Is social media good or bad?", "Should students wear uniforms?",
  "Remote work vs Office.", "Does money buy happiness?"
];

const MOCK_QUESTIONS = [
  "Tell me about yourself.", "What are your greatest strengths?",
  "Describe a time you demonstrated leadership.", "Why should we hire you?",
  "How do you handle stress?", "Describe a time you failed.",
  "What is your dream job?", "How do you prioritize work?",
  "Tell me about a challenge you faced.", "Where do you see yourself in 5 years?"
];

// Helper to generate realistic answers (2-3 paragraphs)
const getRealisticAnswer = (topic) => {
  const answers = {
    "Tell me about yourself.": "I am a dedicated professional with over six years of experience in the technology sector, specifically focusing on full-stack development. My journey began with a deep curiosity about how the web works, which led me to pursue a degree in Computer Science. Since then, I have had the privilege of working with several high-growth startups where I've sharpened my skills in React, Node.js, and cloud architecture. I pride myself on being a proactive problem-solver who doesn't just write code but seeks to understand the underlying business challenges to provide the most effective solutions.\n\nBeyond my technical expertise, I am a firm believer in the power of clear communication and team collaboration. I have led multiple cross-functional teams to successfully deliver complex projects on tight deadlines. I find that the most rewarding part of my work is mentoring junior engineers and watching them grow into confident contributors. I believe that a strong team is built on mutual respect, continuous learning, and a shared vision for excellence.\n\nIn the long term, I am looking to transition into a more strategic role where I can influence product roadmaps and architectural decisions at a larger scale. I am particularly interested in how AI can be leveraged to improve developer productivity and user experience. My goal is to remain at the forefront of technological innovation while fostering a culture of mentorship and high performance within my organization.",
    
    "What are your greatest strengths?": "One of my greatest strengths is my adaptability in rapidly changing environments. In the tech world, tools and frameworks evolve almost weekly, and I have developed a proven method for quickly assessing and mastering new technologies. For instance, when my previous company decided to migrate our entire infrastructure to a serverless architecture, I took the lead in researching best practices and training the rest of the team. This allowed us to complete the migration two weeks ahead of schedule without any significant downtime.\n\nAnother strength I bring to the table is my ability to translate complex technical jargon into language that stakeholders and non-technical team members can easily understand. I've found that many projects fail not because of technical limitations, but because of a breakdown in communication between the engineering team and the product owners. By acting as a bridge, I ensure that everyone is aligned on the project's goals, which significantly reduces friction and leads to higher-quality outcomes.\n\nFinally, I possess a very strong sense of ownership and accountability. When I take on a task, I see it through from inception to deployment, ensuring every detail is polished. I am not someone who simply checks off boxes; I am constantly looking for ways to optimize performance and improve code maintainability. This 'big picture' thinking helps me anticipate potential issues before they become critical problems, saving the company both time and resources.",
    
    "My favorite childhood memory.": "My most cherished childhood memory takes me back to the long, golden summers spent at my grandparents' countryside cottage. I remember the air always smelled of pine needles and fresh rain. My cousins and I would spend every waking hour outdoors, building elaborate forts in the woods and pretending we were explorers in an undiscovered land. There was a small, crystal-clear creek nearby where we would try to catch minnows with our bare hands, usually unsuccessfully, but the laughter and the sense of absolute freedom were what mattered most.\n\nI also remember the quiet evenings when my grandmother would bake fresh bread, and the entire house would be filled with that warm, comforting aroma. We would sit around the large wooden table, illuminated by the soft glow of oil lamps, and listen to my grandfather tell stories about his own youth. Those stories were filled with wisdom and humor, and they instilled in me a deep appreciation for family history and the art of storytelling. It was a time of simple pleasures and deep connections that have stayed with me into adulthood.\n\nReflecting on those times, I realize how much those summers shaped my perspective on life. They taught me the importance of being present in the moment and finding beauty in the natural world. In today’s fast-paced, digital age, I often find myself longing for that simplicity. I try to carry that same sense of wonder and curiosity into my daily life, reminding myself that some of the most profound experiences are found in the quietest, most unhurried moments.",
    
    "A book that deeply influenced me.": "'Atomic Habits' by James Clear is a book that fundamentally shifted my understanding of progress and personal growth. Before reading it, I used to focus almost entirely on 'big wins' and massive transformations, which often led to burnout and frustration when results didn't happen overnight. Clear's philosophy of focusing on 1% improvements every day made me realize that the path to mastery is built on the mundane, repetitive actions we take when no one is watching. It's the systems we build, not just the goals we set, that determine our long-term success.\n\nThis book provided me with a practical framework for breaking down complex skills into manageable, daily habits. I started applying the concept of 'habit stacking' to my language learning and coding practice, which helped me stay consistent even on days when my motivation was low. By making the right actions obvious and easy, I was able to eliminate the friction that usually leads to procrastination. The transformation wasn't immediate, but after a few months, I could see a massive difference in my productivity and mental clarity.\n\nWhat I appreciated most was the emphasis on identity-based habits. Instead of saying 'I want to be a better speaker,' I started telling myself 'I am someone who practices every day.' This subtle shift in mindset made the habits feel less like chores and more like a core part of who I am. I’ve recommended this book to countless colleagues and friends because its lessons are universal—whether you're trying to build a business, learn a new language, or simply improve your health, the power of small habits is undeniable.",
    
    "Is social media good or bad?": "The impact of social media on modern society is an incredibly complex issue that cannot be boiled down to a simple 'good' or 'bad.' On the positive side, social media has democratized information and provided a platform for voices that were previously marginalized. It has allowed us to maintain connections with friends and family across vast distances and has been a powerful tool for social movements and community building. In many ways, the world has become smaller and more interconnected, fostering a sense of global citizenship that was unimaginable just a few decades ago.\n\nHowever, we cannot ignore the significant negative consequences that have emerged alongside these benefits. The 'attention economy' that drives these platforms often prioritizes engagement over truth, leading to the rapid spread of misinformation and the creation of ideological echo chambers. Furthermore, the constant exposure to curated, idealized versions of other people's lives has been linked to increased rates of anxiety, depression, and body image issues, particularly among younger generations. The line between healthy connection and addictive consumption has become dangerously blurred.\n\nUltimately, I believe that social media is a tool, and like any tool, its impact depends entirely on how we use it. We need to develop greater digital literacy and more robust ethical frameworks for the companies that design these algorithms. As individuals, we must be more intentional about our 'digital diet,' seeking out diverse perspectives and knowing when to disconnect to protect our mental well-being. The challenge for the next decade will be finding a way to harness the connectivity of social media while mitigating its more corrosive effects on our public discourse and private lives."
  };
  return answers[topic] || `${topic}\n\nThis is a detailed reflection on the subject of "${topic}". It explores the nuances of the situation from multiple angles, considering both the personal impact and the broader societal implications. By examining the data and my own lived experiences, I aim to draw meaningful conclusions that can inform future growth and decision-making.\n\nFurthermore, the complexity of this topic requires a structured approach to ensure all key points are addressed. I believe that through continuous practice and critical thinking, one can develop a much deeper understanding of the world around them. This entry serves as a milestone in that journey of discovery and mastery.`;
};

// Helper to generate realistic AI feedback (Elaborative)
const getRealisticFeedback = (type, level) => {
  const feedbacks = {
    A2: {
      speaking: "Proficiency Level: **A2 - Elementary**\n\n### 🌟 Strengths\n*   **Basic Communication:** You successfully conveyed the core message and stayed on topic throughout the recording.\n*   **Clarity:** Your pronunciation of high-frequency words (e.g., 'work', 'family', 'daily') was clear and easy to understand.\n\n### 🛠️ Areas for Improvement\n*   **Fluency & Pacing:** There are significant hesitations between sentences. You tend to speak in isolated words rather than phrases.\n*   **Grammar Range:** You rely heavily on the simple present tense. Try incorporating the past simple when discussing previous experiences.\n\n### 🚀 Next Steps\n1.  **Sentence Combining:** Practice joining two short sentences using 'and', 'but', or 'because'.\n2.  **Shadowing:** Listen to a basic dialogue and try to repeat it immediately after the speaker to improve your rhythm.",
      writing: "Proficiency Level: **A2 - Elementary**\n\n### 🌟 Strengths\n*   **Organization:** You used basic paragraph breaks which helped in following your logic.\n*   **Vocabulary:** You utilized common adjectives correctly to describe your feelings and experiences.\n\n### 🛠️ Areas for Improvement\n*   **Sentence Structure:** Many sentences follow a repetitive 'I + verb' pattern. This makes the writing feel a bit robotic.\n*   **Punctuation:** Ensure you are using full stops correctly to avoid run-on sentences. Some of your ideas are mashed together.\n\n### 🚀 Next Steps\n1.  **Vary Openers:** Try starting some sentences with time expressions like 'Yesterday,' or 'In the morning'.\n2.  **Word Order:** Review the placement of adverbs of frequency (e.g., 'always', 'usually') in your sentences."
    },
    B1: {
      speaking: "Proficiency Level: **B1 - Intermediate**\n\n### 🌟 Strengths\n*   **Coherence:** You are able to connect ideas logically and explain your opinions with some detail.\n*   **Intonation:** You are starting to use stress and pitch to convey meaning, which makes your speech sound more engaging.\n\n### 🛠️ Areas for Improvement\n*   **Vocabulary Precision:** You often use generic words like 'good' or 'thing'. Try to find more specific synonyms to describe your thoughts.\n*   **Grammatical Accuracy:** You occasionally drop the third-person 's' or misuse prepositions of place.\n\n### 🚀 Next Steps\n1.  **Collocations:** Learn groups of words that naturally go together (e.g., 'make a decision' instead of 'do a decision').\n2.  **Recording Review:** Listen back to this recording and count how many times you said 'um' or 'uh'. Try to replace these with short silences.",
      writing: "Proficiency Level: **B1 - Intermediate**\n\n### 🌟 Strengths\n*   **Content Coverage:** You addressed all parts of the prompt and provided relevant examples to support your points.\n*   **Connective Devices:** Good use of 'however', 'therefore', and 'in addition' to link your paragraphs.\n\n### 🛠️ Areas for Improvement\n*   **Tense Consistency:** You sometimes shift between the past and present tense within the same paragraph. Watch out for this during your editing phase.\n*   **Spelling:** There are a few minor spelling errors in more complex words. Double-check your work before submitting.\n\n### 🚀 Next Steps\n1.  **Complex Sentences:** Practice using relative clauses (who, which, that) to add detail without starting a new sentence.\n2.  **Vocabulary Expansion:** Keep a journal of new words you find in reading and try to use at least three of them in your next entry."
    },
    B2: {
      speaking: "Proficiency Level: **B2 - Upper Intermediate**\n\n### 🌟 Strengths\n*   **Fluency:** You speak with a high degree of spontaneity and can maintain a consistent flow without noticeable effort.\n*   **Interactive Style:** Your speech sounds natural and you use fillers like 'actually' or 'well' effectively to buy thinking time.\n\n### 🛠️ Areas for Improvement\n*   **Nuance:** While your points are clear, you could use more sophisticated language to express subtle differences in opinion.\n*   **Pronunciation:** There are minor issues with word endings (ed/s) when you speak quickly. Focus on finishing each word clearly.\n\n### 🚀 Next Steps\n1.  **Idiomatic Language:** Try to incorporate common idioms into your speech to sound more like a native speaker.\n2.  **Topic Variety:** Practice speaking about more abstract or technical topics to test the limits of your current vocabulary.",
      writing: "Proficiency Level: **B2 - Upper Intermediate**\n\n### 🌟 Strengths\n*   **Tone:** You have achieved a consistent and appropriate tone for the task. The writing feels professional and authoritative.\n*   **Structural Logic:** The progression of your argument is clear, with a strong introduction and a well-defined conclusion.\n\n### 🛠️ Areas for Improvement\n*   **Word Variety:** You tend to reuse the same transitional phrases. Try to broaden your repertoire of cohesive devices.\n*   **Grammar Sophistication:** Try using more advanced structures like conditionals or the passive voice to add weight to your arguments.\n\n### 🚀 Next Steps\n1.  **Self-Correction:** Look for 'weak' verbs in your writing and replace them with more powerful, descriptive ones.\n2.  **Peer Review:** Read articles from high-quality publications (like The Economist) and analyze how they structure their arguments."
    },
    C1: {
      speaking: "Proficiency Level: **C1 - Advanced**\n\n### 🌟 Strengths\n*   **Lexical Resource:** You demonstrate a wide range of vocabulary and use it precisely to convey fine shades of meaning.\n*   **Phonological Control:** Your pronunciation is very natural, with correct word and sentence stress throughout.\n\n### 🛠️ Areas for Improvement\n*   **Spontaneity in Complexity:** You occasionally pause slightly when attempting very complex metaphorical language. This is minor but noticeable at this level.\n*   **Register:** Ensure your register is perfectly aligned with the context (e.g., avoiding informal slang in formal interview responses).\n\n### 🚀 Next Steps\n1.  **Nuance Practice:** Focus on mastering 'hedge' words (e.g., 'arguably', 'to some extent') to make your opinions sound more sophisticated.\n2.  **Real-world Immsersion:** Listen to advanced podcasts or lectures and try to summarize their main arguments using the same level of complexity.",
      writing: "Proficiency Level: **C1 - Advanced**\n\n### 🌟 Strengths\n*   **Flow & Cohesion:** Your writing is exceptionally smooth. You guide the reader through complex ideas with ease and elegance.\n*   **Vocabulary Range:** You use rare and sophisticated words correctly and naturally within the context of the piece.\n\n### 🛠️ Areas for Improvement\n*   **Conciseness:** At times, your sentences are slightly overly elaborate. Aim for the most impactful way to say something without losing the C1 complexity.\n*   **Stylistic Nuance:** You could experiment more with rhetorical devices like parallelism or contrast to make your writing more persuasive.\n\n### 🚀 Next Steps\n1.  **Editing for Impact:** Practice 'tightening' your writing by removing redundant words while keeping the sophisticated structures.\n2.  **Diverse Styles:** Practice writing in very different formats (e.g., a formal report vs. a persuasive blog post) to ensure your C1 skills are versatile."
    }
  };
  return feedbacks[level]?.[type] || feedbacks['B2'][type];
};

const LEVELS = ['A2', 'A2', 'B1', 'B1', 'B1', 'B1', 'B2', 'B2', 'B2', 'B2', 'B2', 'C1', 'C1', 'C1'];

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

async function seedDemoData() {
  if (!firestore) {
    console.error("❌ Firestore not initialized. Check .env.local");
    return;
  }

  console.log("🚀 Starting Demo User Seeding...");

  try {
    // 1. Fetch Content to get valid Category/Video IDs
    const contentDoc = await firestore.collection('global').doc('content').get();
    if (!contentDoc.exists) {
      console.error("❌ Global content not found. Run the app first to initialize content.");
      return;
    }
    const content = contentDoc.data();
    const categories = content.categories;
    const videoCats = categories.filter(c => c.type === 'listening');
    const audioCat = categories.find(c => c.type === 'speaking');
    const writeCat = categories.find(c => c.type === 'write');

    if (!audioCat || !writeCat || videoCats.length === 0) {
      console.error("❌ Missing required categories in DB.");
      return;
    }

    // 2. Generate History (Last 14 days)
    const today = new Date();
    const dailyCompletions = [];
    const categoryProgress = {};
    const audioEntries = [];
    const writeEntries = [];

    // Initialize progress containers
    categories.forEach(c => {
      categoryProgress[c.id] = {
        streakCount: 0,
        lastWatchedDate: null,
        completedVideoIds: [],
        audioIds: [],
        writeIds: []
      };
    });

    for (let i = 13; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = getLocalDateString(date);
      const timestamp = date.toISOString();
      const level = LEVELS[13 - i] || 'B2'; // Progressive difficulty

      // --- Listening ---
      // Pick a random video category and mark a video as watched
      const vidCat = videoCats[Math.floor(Math.random() * videoCats.length)];
      if (vidCat.videoIds.length > 0) {
        const vidId = vidCat.videoIds[Math.floor(Math.random() * vidCat.videoIds.length)];
        
        // Update Progress
        const progress = categoryProgress[vidCat.id];
        if (!progress.completedVideoIds.includes(vidId)) {
            progress.completedVideoIds.push(vidId);
        }
        progress.lastWatchedDate = timestamp;
        progress.streakCount++; 
      }

      // --- Speaking (Audio) ---
      // 50% chance of doing speaking task
      if (Math.random() > 0.3) {
        const isInterview = Math.random() > 0.5;
        // 30% chance of being an image description task
        const isImageTask = !isInterview && Math.random() > 0.7;
        
        let topic;
        let imageUrl = null;

        if (isImageTask) {
            topic = `Image Description - ${dateStr}`;
            const randomSeed = Math.random().toString(36).substring(7);
            imageUrl = `https://picsum.photos/seed/${randomSeed}/600/400`;
        } else {
            topic = isInterview 
                ? MOCK_QUESTIONS[Math.floor(Math.random() * MOCK_QUESTIONS.length)]
                : MOCK_TOPICS[Math.floor(Math.random() * MOCK_TOPICS.length)];
        }
        
        const entryId = Math.random().toString(36).substr(2, 9);
        const entry = {
            id: entryId,
            title: topic,
            timestamp: timestamp,
            url: "mock_audio_url", // No real audio blob
            proficiencyLevel: level,
            feedback: getRealisticFeedback('speaking', level),
            imageUrl
        };
        // Remove undefined keys
        Object.keys(entry).forEach(key => entry[key] === undefined && delete entry[key]);
        if (entry.imageUrl === null) delete entry.imageUrl;

        audioEntries.push(entry);
        
        // Update Progress
        categoryProgress[audioCat.id].audioIds.push(entryId);
        categoryProgress[audioCat.id].lastWatchedDate = timestamp;
        categoryProgress[audioCat.id].streakCount++;
      }

      // --- Writing ---
      // 50% chance of doing writing task
      if (Math.random() > 0.3) {
        // 30% chance of being an image description task
        const isImageTask = Math.random() > 0.7;
        
        let topic;
        let imageUrl = null;
        let content;

        if (isImageTask) {
            const randomSeed = Math.random().toString(36).substring(7);
            topic = `Image Description - ${dateStr}`;
            imageUrl = `https://picsum.photos/seed/${randomSeed}/600/400`;
            content = "This image depicts a vibrant scene full of color and life. In the foreground, I can see... (simulated description of the visual elements). The lighting suggests it is late afternoon, casting long, dramatic shadows.";
        } else {
            topic = MOCK_TOPICS[Math.floor(Math.random() * MOCK_TOPICS.length)];
            content = getRealisticAnswer(topic);
        }

        const entryId = Math.random().toString(36).substr(2, 9);
        const entry = {
            id: entryId,
            title: topic,
            content: content,
            timestamp: timestamp,
            proficiencyLevel: level,
            feedback: getRealisticFeedback('writing', level),
            imageUrl
        };
        // Remove undefined/null keys if preferred, or keep null
        Object.keys(entry).forEach(key => entry[key] === undefined && delete entry[key]);
        if (entry.imageUrl === null) delete entry.imageUrl;

        writeEntries.push(entry);

        // Update Progress
        categoryProgress[writeCat.id].writeIds.push(entryId);
        categoryProgress[writeCat.id].lastWatchedDate = timestamp;
        categoryProgress[writeCat.id].streakCount++;
      }

      // Mark day as complete (Assuming at least one activity done)
      dailyCompletions.push(dateStr);
    }

    // 3. Construct User Data
    const userData = {
        role: 'user',
        activeCategoryIds: categories.map(c => c.id),
        dailyCompletions,
        categoryProgress,
        audioEntries,
        writeEntries
    };

    // 4. Save to Firestore
    // Save Credentials
    await firestore.collection('credentials').doc(USERNAME).set({
        password: hashPassword(PASSWORD),
        userId: USER_ID
    });
    console.log(`✅ Credentials created for user: ${USERNAME}`);

    // Save User Data
    await firestore.collection('users').doc(USER_ID).set(userData);
    console.log(`✅ User data seeded for ID: ${USER_ID}`);
    console.log(`   - Audio Entries: ${audioEntries.length}`);
    console.log(`   - Write Entries: ${writeEntries.length}`);
    console.log(`   - Streak Days: ${dailyCompletions.length}`);

  } catch (error) {
    console.error("❌ Seeding failed:", error);
  }
}

seedDemoData().then(() => process.exit());
