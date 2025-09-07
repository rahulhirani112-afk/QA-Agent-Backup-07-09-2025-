// // AI-Powered Salesforce Automation Content Script
// // Gemini directly understands natural language and generates execution steps
// // PERSISTENT EXECUTION - Continues through page refreshes and navigation

// console.log('🤖 AI-Powered Salesforce Automation: Loading...');

// let isExecuting = false;
// let progressSidebar = null;
// let currentInstruction = '';
// let executionSteps = [];
// let currentStepIndex = 0;

// // 🔄 PERSISTENCE: Store execution state across page refreshes
// const STORAGE_KEY = 'sf_ai_automation_state';
// const CONTINUATION_CHECK_INTERVAL = 2000; // Check every 2 seconds

// // Initialize persistence on load
// initializePersistentExecution();

// // 🔄 PERSISTENT EXECUTION FUNCTIONS
// function initializePersistentExecution() {
//     // Check if we're continuing an automation after page refresh
//     const savedState = getSavedAutomationState();
//     if (savedState && savedState.isExecuting) {
//         console.log('🔄 RESUMING: Found saved automation state, resuming execution...');
//         resumeAutomationAfterRefresh(savedState);
//     }
    
//     // Set up periodic continuation checks
//     setInterval(checkForContinuation, CONTINUATION_CHECK_INTERVAL);
// }

// function saveAutomationState(state) {
//     try {
//         const stateToSave = {
//             ...state,
//             timestamp: Date.now(),
//             url: window.location.href
//         };
//         sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
//         console.log('💾 PERSISTENCE: Automation state saved');
//     } catch (error) {
//         console.warn('⚠️ Could not save automation state:', error);
//     }
// }

// function getSavedAutomationState() {
//     try {
//         const saved = sessionStorage.getItem(STORAGE_KEY);
//         if (saved) {
//             const state = JSON.parse(saved);
//             // Check if state is not too old (max 10 minutes)
//             if (Date.now() - state.timestamp < 600000) {
//                 return state;
//             }
//         }
//     } catch (error) {
//         console.warn('⚠️ Could not load automation state:', error);
//     }
//     return null;
// }

// function clearAutomationState() {
//     try {
//         sessionStorage.removeItem(STORAGE_KEY);
//         console.log('🗑️ PERSISTENCE: Automation state cleared');
//     } catch (error) {
//         console.warn('⚠️ Could not clear automation state:', error);
//     }
// }

// function checkForContinuation() {
//     const savedState = getSavedAutomationState();
//     if (savedState && savedState.isExecuting && !isExecuting) {
//         console.log('🔄 CONTINUATION: Auto-resuming automation after navigation...');
//         resumeAutomationAfterRefresh(savedState);
//     }
// }

// async function resumeAutomationAfterRefresh(savedState) {
//     console.log('🔄 RESUMING: Automation after page refresh/navigation');
//     console.log('📍 RESUMING: Previous URL:', savedState.url);
//     console.log('📍 RESUMING: Current URL:', window.location.href);
//     console.log('📍 RESUMING: Step index:', savedState.currentStepIndex);
    
//     // Restore state
//     isExecuting = true;
//     currentInstruction = savedState.instruction;
//     executionSteps = savedState.steps;
//     currentStepIndex = savedState.currentStepIndex;
    
//     // Wait for page to fully load
//     await sleep(3000);
    
//     // Recreate progress sidebar
//     createProgressSidebar(currentInstruction);
    
//     // Update progress to show we're resuming
//     showToast('🔄 RESUMING: Continuing automation after page load...', 3000);
    
//     // Continue from where we left off
//     await continueExecutionFromStep(currentStepIndex);
// }

// async function continueExecutionFromStep(stepIndex) {
//     console.log(`🔄 CONTINUING: Execution from step ${stepIndex + 1}/${executionSteps.length}`);
    
//     for (let i = stepIndex; i < executionSteps.length; i++) {
//         const step = executionSteps[i];
//         currentStepIndex = i;
        
//         console.log(`🤖 Step ${i+1}/${executionSteps.length}:`, step);
        
//         updateProgressStep(3 + i, 'executing', step.description);
//         showToast(`🔄 CONTINUING: Step ${i+1}/${executionSteps.length}: ${step.description}`, 2000);
        
//         // Save state before each step
//         saveAutomationState({
//             isExecuting: true,
//             instruction: currentInstruction,
//             steps: executionSteps,
//             currentStepIndex: i
//         });
        
//         try {
//             await executeAIStep(step);
//             updateProgressStep(3 + i, 'completed', step.description);
            
//             // Wait between steps for stability
//             await sleep(1500);
            
//         } catch (stepError) {
//             console.error(`❌ Step ${i+1} failed:`, stepError);
//             updateProgressStep(3 + i, 'error', `Error: ${stepError.message}`);
            
//             // Continue with next step for non-critical errors
//             if (!stepError.message.includes('critical')) {
//                 continue;
//             }
//             throw stepError;
//         }
//     }
    
//     // Automation completed successfully
//     completeAutomation();
// }

// function completeAutomation() {
//     console.log('🎉 COMPLETION: Automation finished successfully');
    
//     isExecuting = false;
//     clearAutomationState();
//     showProgressCompletion();
//     showToast('✅ AI automation completed successfully!', 4000);
    
//     // Notify background script
//     try {
//         chrome.runtime.sendMessage({ type: 'AUTOMATION_COMPLETE' });
//     } catch (error) {
//         console.warn('Could not send completion message:', error);
//     }
// }

// // Progress sidebar management
// chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
//     if (request.action === 'executeAIAutomation') {
//         executeAIAutomation(request.instruction).catch(console.error);
//         sendResponse({ success: true });
//         return true;
//     }
    
//     if (request.action === 'getPageContext') {
//         sendResponse(getCurrentPageContext());
//         return true;
//     }
// });

// /**
//  * 🤖 Main AI Automation Function - WITH PERSISTENCE
//  */
// async function executeAIAutomation(instruction) {
//     if (isExecuting) {
//         showToast('Automation already in progress...', 3000);
//         return;
//     }
    
//     isExecuting = true;
//     currentInstruction = instruction;
    
//     try {
//         createProgressSidebar(instruction);
//         showToast('🤖 Starting AI-powered automation...', 3000);
        
//         // Step 1: Analyze current Salesforce context
//         updateProgressStep(0, 'executing', 'Analyzing Salesforce page context...');
//         const pageContext = getCurrentPageContext();
        
//         // Step 2: Get AI-generated execution plan
//         updateProgressStep(1, 'executing', 'AI generating execution plan...');
//         const executionPlan = await getAIExecutionPlan(instruction, pageContext);
        
//         if (!executionPlan || !executionPlan.steps || executionPlan.steps.length === 0) {
//             throw new Error('AI could not generate a valid execution plan');
//         }
        
//         executionSteps = executionPlan.steps;
        
//         // 💾 SAVE STATE: Before starting execution
//         saveAutomationState({
//             isExecuting: true,
//             instruction: instruction,
//             steps: executionSteps,
//             currentStepIndex: 0
//         });
        
//         // Step 3: Execute AI-generated steps with persistence
//         updateProgressStep(2, 'executing', `Executing ${executionSteps.length} AI-generated steps...`);
//         await executeAIGeneratedStepsWithPersistence(executionSteps);
        
//         completeAutomation();
        
//     } catch (error) {
//         console.error('❌ AI Automation failed:', error);
        
//         isExecuting = false;
//         clearAutomationState();
        
//         showToast(`❌ AI automation failed: ${error.message}`, 5000);
        
//         // Show error in progress sidebar
//         const errorStep = document.createElement('div');
//         errorStep.className = 'sf-step-item sf-step-error';
//         errorStep.innerHTML = `
//             <div class="sf-step-icon">
//                 <div class="sf-step-error-icon">!</div>
//             </div>
//             <div class="sf-step-text">❌ Error: ${error.message}</div>
//         `;
        
//         const container = document.getElementById('sf-steps-container');
//         if (container) container.appendChild(errorStep);
        
//         // Notify background script of error
//         try {
//             chrome.runtime.sendMessage({ 
//                 type: 'AUTOMATION_ERROR', 
//                 error: error.message 
//             });
//         } catch (msgError) {
//             console.warn('Could not send error message:', msgError);
//         }
//     }
// }

// /**
//  * 🤖 Get AI Execution Plan from Gemini
//  */
// async function getAIExecutionPlan(instruction, pageContext) {
//     const API_KEY = "AIzaSyAWpSq4nTD377qg4J4n7bxWiTifvz43IDU";
//     const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

//     const geminiPrompt = `
// You are an expert Salesforce automation AI that can understand natural language and generate precise DOM manipulation steps for Salesforce Lightning Experience.

// 🚨 CRITICAL EXECUTION RULES:
// 1. NEVER STOP EXECUTION - Even if pages refresh or navigate, automation MUST continue
// 2. EXPECT PAGE REFRESHES - When navigating to objects like Accounts, pages will refresh
// 3. HANDLE ALL FORM FILLING - You must handle ALL form filling with AI-generated data
// 4. BE PERSISTENT - Automation will resume automatically after page loads
// 5. PLAN FOR CONTINUATION - Each step should work independently after page navigation

// CURRENT SALESFORCE CONTEXT:
// - URL: ${pageContext.url}
// - Page Title: ${pageContext.title}
// - Current Object: ${pageContext.currentObject || 'Unknown'}
// - Available Form Fields: ${pageContext.currentFormFields.join(', ') || 'None detected'}
// - Page Type: ${detectPageType(pageContext.url)}

// USER INSTRUCTION: "${instruction}"

// SALESFORCE UI PATTERNS YOU MUST UNDERSTAND:
// 1. App Launcher: Button with waffle icon (9 dots) - selector: button[title="App Launcher"], .slds-icon-waffle_container button
// 2. Search in App Launcher: input[placeholder*="Search apps"], input[type="search"]
// 3. Object Links: a[data-label="Accounts"], a[title="Accounts"] - WILL CAUSE PAGE REFRESH
// 4. New Buttons: button[title="New"], lightning-button[title="New"], a[title="New"]
// 5. Save Buttons: lightning-button[variant="brand"], button[title="Save"]
// 6. Form Fields: lightning-input, input.slds-input, lightning-textarea, lightning-combobox
// 7. Related Lists: .slds-card, article.slds-card with text containing "(0)" or count indicators
// 8. Record Type Selection: Modal with radio buttons and "Next" button
// 9. Navigation: Related tab - a[data-label="Related"], a[title="Related"]

// AVAILABLE ACTIONS YOU CAN GENERATE:
// 1. click - Click an element: {action: "click", selector: "button[title='New']", description: "Click New button", expectsNavigation: false}
// 2. navigate_click - Click that causes navigation: {action: "navigate_click", selector: "a[data-label='Accounts']", description: "Navigate to Accounts", expectsNavigation: true, waitTime: 5000}
// 3. type - Type text: {action: "type", selector: "input[name='Name']", text: "Company Name", description: "Enter company name"}
// 4. wait - Wait for element: {action: "wait", duration: 3000, description: "Wait for page to load"}
// 5. wait_for_load - Wait for page load: {action: "wait_for_load", duration: 5000, description: "Wait for navigation to complete"}
// 6. search_and_navigate - Search and navigate: {action: "search_and_navigate", searchText: "Accounts", description: "Search for Accounts and navigate", expectsNavigation: true}
// 7. fill_form_ai - AI form filling: {action: "fill_form_ai", context: "Account creation", description: "AI fills form with realistic data"}
// 8. select_option - Select from dropdown: {action: "select_option", selector: "select", value: "Business", description: "Select option"}
// 9. handle_record_type - Handle record type: {action: "handle_record_type", recordType: "Business Account", description: "Select record type"}
// 10. save_record - Save the record: {action: "save_record", description: "Save the current record"}

// 🔄 NAVIGATION HANDLING RULES:
// - After clicking object links (like Accounts), ALWAYS add wait_for_load step
// - Use expectsNavigation: true for steps that cause page refresh
// - Plan steps that work after page loads
// - Form filling should happen AFTER page is fully loaded

// RESPONSE FORMAT:
// Return ONLY a JSON object with this structure:
// {
//   "understanding": "Brief explanation of what you understood from the instruction",
//   "strategy": "Your execution strategy including navigation handling",
//   "steps": [
//     {
//       "action": "click",
//       "selector": "button[title='App Launcher']",
//       "description": "Open App Launcher",
//       "reasoning": "Need to navigate to object creation",
//       "expectsNavigation": false
//     },
//     {
//       "action": "search_and_navigate", 
//       "searchText": "Accounts",
//       "description": "Search for and navigate to Accounts",
//       "reasoning": "Navigate to Accounts object - will cause page refresh",
//       "expectsNavigation": true
//     },
//     {
//       "action": "wait_for_load",
//       "duration": 5000,
//       "description": "Wait for Accounts page to fully load",
//       "reasoning": "Ensure page is ready after navigation"
//     }
//   ]
// }

// 🎯 ENHANCED EXAMPLES WITH NAVIGATION HANDLING:

// Input: "Create a new Account"
// Output: {
//   "understanding": "User wants to create a new Account record",
//   "strategy": "Navigate via App Launcher to Accounts (expect page refresh), wait for load, click New, handle record type, AI fill form, save",
//   "steps": [
//     {"action": "click", "selector": "button[title='App Launcher']", "description": "Open App Launcher", "reasoning": "Access object navigation", "expectsNavigation": false},
//     {"action": "wait", "duration": 2000, "description": "Wait for App Launcher to load"},
//     {"action": "search_and_navigate", "searchText": "Accounts", "description": "Search and navigate to Accounts", "reasoning": "Go to Accounts - will refresh page", "expectsNavigation": true},
//     {"action": "wait_for_load", "duration": 5000, "description": "Wait for Accounts page to fully load", "reasoning": "Ensure page ready after navigation"},
//     {"action": "click", "selector": "button[title='New'], a[title='New']", "description": "Click New Account button", "reasoning": "Start Account creation", "expectsNavigation": false},
//     {"action": "wait", "duration": 3000, "description": "Wait for form to load"},
//     {"action": "handle_record_type", "recordType": "default", "description": "Handle record type selection", "reasoning": "Select appropriate record type"},
//     {"action": "fill_form_ai", "context": "Account creation", "description": "AI fills Account form with realistic business data", "reasoning": "Populate all form fields intelligently"},
//     {"action": "save_record", "description": "Save the Account record", "reasoning": "Complete the Account creation"}
//   ]
// }

// Input: "Fill this form with data"
// Output: {
//   "understanding": "User wants AI to fill the current form with realistic data",
//   "strategy": "Analyze current form and fill all fields with appropriate AI-generated data",
//   "steps": [
//     {"action": "fill_form_ai", "context": "Current form completion", "description": "AI analyzes and fills all form fields with realistic data", "reasoning": "Complete the form intelligently", "expectsNavigation": false},
//     {"action": "wait", "duration": 2000, "description": "Wait for form completion"},
//     {"action": "save_record", "description": "Save the completed record", "reasoning": "Complete the form submission"}
//   ]
// }

// 🚨 CRITICAL REQUIREMENTS:
// 1. ALWAYS include wait_for_load after navigation steps
// 2. Set expectsNavigation: true for steps that cause page refresh
// 3. Use fill_form_ai for ALL form filling - never specify individual fields
// 4. Plan for automation to continue after page refreshes
// 5. Always include save_record at the end for record creation
// 6. Be specific about what you're clicking/navigating to
// 7. Handle record type selection when creating records
// 8. Wait appropriately between steps (3-5 seconds for page loads)

// REMEMBER: Pages WILL refresh when navigating to objects like Accounts, Contacts, etc. The automation system will automatically resume after page loads, so plan your steps accordingly!

// Now generate the execution plan for: "${instruction}"
// `;

//     try {
//         console.log('🤖 Calling Gemini AI for execution plan...');
        
//         const response = await fetch(endpoint, {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//                 contents: [{ role: "user", parts: [{ text: geminiPrompt }] }],
//                 generationConfig: {
//                     temperature: 0.1,
//                     topK: 1,
//                     topP: 1,
//                     maxOutputTokens: 4096,
//                 }
//             })
//         });

//         if (!response.ok) {
//             throw new Error(`Gemini API error: ${response.status}`);
//         }

//         const data = await response.json();
//         if (!data?.candidates || data.candidates.length === 0) {
//             throw new Error('No response from Gemini AI');
//         }

//         let rawResponse = data.candidates[0].content.parts[0].text;
//         console.log('🤖 Gemini raw response:', rawResponse);
        
//         // Clean and parse JSON
//         let jsonString = rawResponse.replace(/```json|```/g, "").trim();
//         const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
//         if (jsonMatch) {
//             jsonString = jsonMatch[0];
//         }

//         const executionPlan = JSON.parse(jsonString);
        
//         console.log('🤖 AI Execution Plan:', executionPlan);
//         console.log('🤖 Understanding:', executionPlan.understanding);
//         console.log('🤖 Strategy:', executionPlan.strategy);
//         console.log('🤖 Steps:', executionPlan.steps?.length || 0);
        
//         return executionPlan;

//     } catch (error) {
//         console.error('❌ Gemini AI Error:', error);
//         throw new Error(`AI planning failed: ${error.message}`);
//     }
// }

// /**
//  * 🤖 Execute AI-Generated Steps WITH PERSISTENCE
//  */
// async function executeAIGeneratedStepsWithPersistence(steps) {
//     console.log(`🤖 Executing ${steps.length} AI-generated steps with persistence...`);
    
//     await continueExecutionFromStep(0);
// }

// /**
//  * 🤖 Execute Individual AI Step WITH NAVIGATION HANDLING
//  */
// async function executeAIStep(step) {
//     console.log(`🎯 Executing AI step:`, step);
    
//     switch (step.action) {
//         case 'click':
//             await aiClick(step.selector, step.description);
//             break;
            
//         case 'navigate_click':
//             await aiNavigateClick(step.selector, step.description, step.waitTime || 5000);
//             break;
            
//         case 'type':
//             await aiType(step.selector, step.text, step.description);
//             break;
            
//         case 'wait':
//             await sleep(step.duration || 2000);
//             break;
            
//         case 'wait_for_load':
//             console.log(`⏳ WAITING: ${step.duration}ms for page load`);
//             await sleep(step.duration || 5000);
//             // Check if page is actually loaded
//             await waitForPageReady();
//             break;
            
//         case 'navigate':
//             await aiNavigate(step.url, step.description);
//             break;
            
//         case 'search_and_navigate':
//             await aiSearchAndNavigate(step.searchText, step.description);
//             break;
            
//         case 'search_and_click':
//             await aiSearchAndClick(step.searchText, step.clickTarget, step.description);
//             break;
            
//         case 'fill_form_ai':
//             await aiFillForm(step.context, step.description);
//             break;
            
//         case 'select_option':
//             await aiSelectOption(step.selector, step.value, step.description);
//             break;
            
//         case 'handle_record_type':
//             await aiHandleRecordType(step.recordType, step.description);
//             break;
            
//         case 'save_record':
//             await aiSaveRecord(step.description);
//             break;
            
//         default:
//             console.warn(`❌ Unknown AI action: ${step.action}`);
//     }
    
//     // If this step expects navigation, save state and prepare for continuation
//     if (step.expectsNavigation) {
//         console.log('🔄 NAVIGATION: Step expects page navigation, saving state...');
//         const nextStepIndex = currentStepIndex + 1;
        
//         saveAutomationState({
//             isExecuting: true,
//             instruction: currentInstruction,
//             steps: executionSteps,
//             currentStepIndex: nextStepIndex
//         });
        
//         showToast('🔄 NAVIGATION: Page will refresh, automation will continue...', 3000);
//     }
// }

// /**
//  * 🤖 AI Click Function
//  */
// async function aiClick(selector, description) {
//     console.log(`🎯 AI Click: ${description} (${selector})`);
    
//     // Try multiple selector strategies
//     const selectors = Array.isArray(selector) ? selector : [selector];
    
//     for (const sel of selectors) {
//         // Handle special selectors
//         if (sel.includes(':has-text(')) {
//             const element = await findElementByText(sel);
//             if (element) {
//                 await clickElement(element, description);
//                 return;
//             }
//         } else {
//             const element = document.querySelector(sel);
//             if (element && isElementVisible(element)) {
//                 await clickElement(element, description);
//                 return;
//             }
//         }
//     }
    
//     // Fallback: search for elements by text content
//     const fallbackElement = await findElementByFallback(selector, description);
//     if (fallbackElement) {
//         await clickElement(fallbackElement, description);
//         return;
//     }
    
//     throw new Error(`Could not find element to click: ${selector}`);
// }

// /**
//  * 🤖 AI Type Function
//  */
// async function aiType(selector, text, description) {
//     console.log(`⌨️ AI Type: ${description} (${text})`);
    
//     const element = await findElement(selector);
//     if (!element) {
//         throw new Error(`Could not find element to type in: ${selector}`);
//     }
    
//     element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     await sleep(500);
    
//     element.focus();
//     element.value = '';
//     element.value = text;
    
//     // Trigger all necessary events
//     element.dispatchEvent(new Event('input', { bubbles: true }));
//     element.dispatchEvent(new Event('change', { bubbles: true }));
//     element.dispatchEvent(new Event('blur', { bubbles: true }));
    
//     console.log(`✅ Typed: "${text}"`);
// }

// /**
//  * 🤖 AI Navigate Click Function (for navigation that causes page refresh)
//  */
// async function aiNavigateClick(selector, description, waitTime = 5000) {
//     console.log(`🧭 AI Navigate Click: ${description} (${selector})`);
    
//     const element = await findElement(selector);
//     if (!element) {
//         throw new Error(`Could not find navigation element: ${selector}`);
//     }
    
//     // Highlight the element
//     await highlightElement(element, 'Navigation Click');
    
//     // Click the element that will cause navigation
//     element.focus();
//     element.click();
    
//     console.log(`🔄 NAVIGATION: Clicked element, expecting page refresh in ${waitTime}ms`);
//     showToast(`🔄 NAVIGATION: Page will refresh, continuing automation...`, 3000);
// }

// /**
//  * 🤖 AI Search and Navigate Function (handles navigation with page refresh)
//  */
// async function aiSearchAndNavigate(searchText, description) {
//     console.log(`🔍 AI Search and Navigate: ${description} (${searchText})`);
    
//     // Find search input
//     const searchInput = await findElement([
//         'input[placeholder*="Search apps"]',
//         'input[placeholder*="Search"]',
//         'input[type="search"]'
//     ]);
    
//     if (!searchInput) {
//         throw new Error('Could not find search input');
//     }
    
//     // Type search text
//     searchInput.focus();
//     searchInput.value = '';
//     searchInput.value = searchText;
//     searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    
//     await sleep(2000);
    
//     // Find and click the result (this will cause navigation)
//     const resultElement = await findElementByText(`a:contains("${searchText}")`) ||
//                           await findElement(`a[data-label="${searchText}"]`) ||
//                           await findElement(`a[title="${searchText}"]`);
    
//     if (resultElement) {
//         await highlightElement(resultElement, `Navigate to ${searchText}`);
//         resultElement.click();
//         console.log(`🔄 NAVIGATION: Clicked ${searchText}, expecting page refresh`);
//     } else {
//         throw new Error(`Could not find navigation result for: ${searchText}`);
//     }
// }

// /**
//  * 🤖 AI Save Record Function
//  */
// async function aiSaveRecord(description) {
//     console.log(`💾 AI Save Record: ${description}`);
    
//     // Find save button
//     const saveButton = await findElement([
//         'lightning-button[variant="brand"]',
//         'button[title="Save"]',
//         'lightning-button[title="Save"]',
//         'input[value="Save"]',
//         'button[name="save"]'
//     ]);
    
//     if (!saveButton) {
//         throw new Error('Could not find Save button');
//     }
    
//     await highlightElement(saveButton, 'Save Record');
    
//     saveButton.focus();
//     saveButton.click();
    
//     // Wait for save to complete
//     await sleep(3000);
    
//     console.log('✅ Record save initiated');
// }

// /**
//  * 🤖 Wait for Page Ready Function
//  */
// async function waitForPageReady() {
//     console.log('⏳ WAITING: For page to be ready...');
    
//     let attempts = 0;
//     const maxAttempts = 20;
    
//     while (attempts < maxAttempts) {
//         // Check if page is loading
//         const isLoading = document.querySelector('.slds-spinner, .loading, [data-loading="true"]');
        
//         // Check if Salesforce Lightning is ready
//         const lightningReady = document.querySelector('[data-aura-rendered-by], .slds-, lightning-');
        
//         // Check if document is ready
//         const documentReady = document.readyState === 'complete';
        
//         if (!isLoading && lightningReady && documentReady) {
//             console.log('✅ READY: Page is ready for automation');
//             return true;
//         }
        
//         await sleep(500);
//         attempts++;
        
//         if (attempts % 5 === 0) {
//             console.log(`⏳ WAITING: Still waiting for page ready... (${attempts}/${maxAttempts})`);
//         }
//     }
    
//     console.log('⚠️ TIMEOUT: Page ready timeout reached, continuing anyway');
//     return false;
// }

// /**
//  * 🤖 AI Search and Click Function
//  */
// async function aiSearchAndClick(searchText, clickTarget, description) {
//     console.log(`🔍 AI Search and Click: ${description}`);
    
//     // Find search input
//     const searchInput = await findElement([
//         'input[placeholder*="Search apps"]',
//         'input[placeholder*="Search"]',
//         'input[type="search"]'
//     ]);
    
//     if (!searchInput) {
//         throw new Error('Could not find search input');
//     }
    
//     // Type search text
//     searchInput.focus();
//     searchInput.value = '';
//     searchInput.value = searchText;
//     searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    
//     await sleep(2000);
    
//     // Find and click the result
//     const resultElement = await findElementByText(`a:contains("${searchText}")`);
//     if (resultElement) {
//         await clickElement(resultElement, `Click ${searchText} result`);
//     } else {
//         throw new Error(`Could not find search result for: ${searchText}`);
//     }
// }

// /**
//  * 🤖 AI Form Fill Function - ENHANCED WITH GEMINI INTELLIGENCE
//  */
// async function aiFillForm(context, description) {
//     console.log(`📝 AI Form Fill: ${description} (${context})`);
    
//     // Wait for form to be fully ready
//     await waitForPageReady();
//     await sleep(2000);
    
//     // Analyze form fields more comprehensively
//     const formFields = analyzeCurrentFormEnhanced();
    
//     if (formFields.length === 0) {
//         console.warn('⚠️ No form fields found to fill');
//         showToast('⚠️ No form fields detected', 2000);
//         return;
//     }
    
//     console.log(`📊 FORM ANALYSIS: Found ${formFields.length} fillable fields`);
//     showToast(`📊 AI analyzing ${formFields.length} form fields...`, 3000);
    
//     // Get AI data for form fields with enhanced context
//     const aiData = await getAIFormDataEnhanced(formFields, context);
    
//     if (!aiData || Object.keys(aiData).length === 0) {
//         console.warn('⚠️ AI could not generate form data');
//         showToast('⚠️ AI data generation failed', 2000);
//         return;
//     }
    
//     console.log(`🤖 AI GENERATED: Data for ${Object.keys(aiData).length} fields`);
//     showToast(`🤖 AI filling ${Object.keys(aiData).length} fields...`, 3000);
    
//     // Fill each field with enhanced error handling
//     let filledCount = 0;
//     for (const field of formFields) {
//         if (aiData[field.name] !== undefined) {
//             try {
//                 await fillFormFieldEnhanced(field, aiData[field.name]);
//                 filledCount++;
                
//                 // Show progress for each field
//                 if (formFields.length > 5) {
//                     showToast(`📝 Filled ${filledCount}/${formFields.length} fields...`, 1000);
//                 }
                
//                 await sleep(300);
//             } catch (error) {
//                 console.warn(`⚠️ Could not fill field ${field.name}:`, error);
//             }
//         }
//     }
    
//     console.log(`✅ AI FORM FILL COMPLETED: ${filledCount}/${formFields.length} fields filled`);
//     showToast(`✅ AI filled ${filledCount} fields successfully!`, 3000);
    
//     // Wait for all field updates to process
//     await sleep(2000);
// }

// /**
//  * 🤖 Enhanced Form Analysis
//  */
// function analyzeCurrentFormEnhanced() {
//     const fields = [];
    
//     // Enhanced selectors for different Salesforce field types
//     const fieldSelectors = [
//         'input[type="text"]:not([readonly]):not([disabled])',
//         'input[type="email"]:not([readonly]):not([disabled])',
//         'input[type="tel"]:not([readonly]):not([disabled])',
//         'input[type="number"]:not([readonly]):not([disabled])',
//         'input[type="url"]:not([readonly]):not([disabled])',
//         'textarea:not([readonly]):not([disabled])',
//         'select:not([disabled])',
//         'lightning-input:not([readonly]):not([disabled])',
//         'lightning-textarea:not([readonly]):not([disabled])',
//         'lightning-combobox:not([disabled])',
//         'input.slds-input:not([readonly]):not([disabled])',
//         'textarea.slds-textarea:not([readonly]):not([disabled])'
//     ];
    
//     fieldSelectors.forEach(selector => {
//         const elements = document.querySelectorAll(selector);
//         elements.forEach(element => {
//             if (isElementVisible(element) && !isFieldExcluded(element)) {
//                 const fieldInfo = extractFieldInfo(element);
//                 if (fieldInfo) {
//                     fields.push(fieldInfo);
//                 }
//             }
//         });
//     });
    
//     // Remove duplicates based on name/id
//     const uniqueFields = fields.filter((field, index, self) => 
//         index === self.findIndex(f => f.name === field.name)
//     );
    
//     console.log(`📊 ENHANCED ANALYSIS: Found ${uniqueFields.length} unique fillable fields`);
//     return uniqueFields;
// }

// function extractFieldInfo(element) {
//     const name = element.name || 
//                 element.id || 
//                 element.getAttribute('data-field-name') || 
//                 element.getAttribute('field-name') ||
//                 element.getAttribute('data-id') ||
//                 'unknown_' + Math.random().toString(36).substr(2, 9);
    
//     const type = element.type || 'text';
//     const tagName = element.tagName.toLowerCase();
    
//     // Get field label for better AI understanding
//     const label = getFieldLabel(element);
    
//     // Determine if field is required
//     const required = element.required || 
//                     element.hasAttribute('required') ||
//                     element.getAttribute('aria-required') === 'true' ||
//                     (label && label.includes('*'));
    
//     return {
//         element: element,
//         name: name,
//         type: type,
//         tagName: tagName,
//         label: label || name,
//         required: required,
//         placeholder: element.placeholder || '',
//         value: element.value || ''
//     };
// }

// function getFieldLabel(element) {
//     // Strategy 1: Associated label
//     if (element.id) {
//         const label = document.querySelector(`label[for="${element.id}"]`);
//         if (label) return label.textContent.trim();
//     }
    
//     // Strategy 2: Parent label
//     const parentLabel = element.closest('label');
//     if (parentLabel) return parentLabel.textContent.trim();
    
//     // Strategy 3: Nearby label elements
//     const container = element.closest('.slds-form-element, .form-group, .field-container');
//     if (container) {
//         const label = container.querySelector('label, .slds-form-element__label, .field-label');
//         if (label) return label.textContent.trim();
//     }
    
//     // Strategy 4: Lightning component attributes
//     if (element.tagName.toLowerCase().startsWith('lightning-')) {
//         const label = element.getAttribute('label') || element.getAttribute('field-label');
//         if (label) return label;
//     }
    
//     return null;
// }

// function isFieldExcluded(element) {
//     const excludePatterns = [
//         'search', 'filter', 'hidden', 'password', 'captcha'
//     ];
    
//     const elementText = (element.name || element.id || element.className || '').toLowerCase();
//     return excludePatterns.some(pattern => elementText.includes(pattern));
// }

// /**
//  * 🤖 Enhanced AI Form Data Generation
//  */
// async function getAIFormDataEnhanced(formFields, context) {
//     const API_KEY = "AIzaSyD2SEIrk0TXk32YMmDJ83YvUIWUfvQEXTc";
//     const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

//     const fieldDescriptions = formFields.map(field => {
//         let desc = `${field.name} (${field.type}`;
//         if (field.label && field.label !== field.name) {
//             desc += `, label: "${field.label}"`;
//         }
//         if (field.required) desc += ', required';
//         if (field.placeholder) desc += `, placeholder: "${field.placeholder}"`;
//         desc += ')';
//         return desc;
//     }).join('\n');

//     const prompt = `Generate realistic, professional business data for a Salesforce ${context} form with these fields:

// ${fieldDescriptions}

// REQUIREMENTS:
// - Return as JSON object with field names as keys
// - Use realistic business data appropriate for ${context}
// - Make all data unique with timestamp: ${Date.now()}
// - For required fields, always provide values
// - For names, use professional business names
// - For emails, use professional business format
// - For phone numbers, use proper business format
// - For amounts/numbers, use realistic business values
// - For dates, use reasonable future dates
// - For addresses, use real business addresses

// FIELD MAPPING RULES:
// - Name/Account Name/Company Name: Use "TechCorp Solutions [timestamp]" format
// - First Name: Use professional first names
// - Last Name: Use professional last names  
// - Email: Use format like "contact[timestamp]@company.com"
// - Phone: Use format like "+1-555-[7-digit-number]"
// - Website: Use format like "https://company[timestamp].com"
// - Annual Revenue: Use values like 1000000, 5000000, etc.
// - Employees: Use values like 50, 100, 500, etc.
// - Industry: Use values like "Technology", "Manufacturing", etc.
// - Description: Use professional business descriptions

// Example response format:
// {
//   "Name": "TechCorp Solutions ${Date.now()}",
//   "Email": "contact${Date.now()}@techcorp.com",
//   "Phone": "+1-555-${Math.floor(1000000 + Math.random() * 9000000)}",
//   "Website": "https://techcorp${Date.now()}.com"
// }

// Generate data for the provided fields:`;

//     try {
//         console.log('🌐 ENHANCED AI: Calling Gemini for form data...');
        
//         const response = await fetch(endpoint, {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//                 contents: [{ role: "user", parts: [{ text: prompt }] }],
//                 generationConfig: {
//                     temperature: 0.3,
//                     topK: 20,
//                     topP: 0.8,
//                     maxOutputTokens: 2048,
//                 }
//             })
//         });

//         if (!response.ok) {
//             throw new Error(`Gemini API error: ${response.status}`);
//         }

//         const data = await response.json();
//         if (!data?.candidates || data.candidates.length === 0) {
//             throw new Error('No response from Gemini AI');
//         }

//         const rawResponse = data.candidates[0].content.parts[0].text;
//         console.log('🤖 ENHANCED AI: Raw response received');
        
//         const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
//         if (jsonMatch) {
//             const aiData = JSON.parse(jsonMatch[0]);
//             console.log('✅ ENHANCED AI: Generated data for', Object.keys(aiData).length, 'fields');
//             return aiData;
//         }
        
//         throw new Error('Could not parse AI response');
        
//     } catch (error) {
//         console.error('❌ ENHANCED AI: Form data generation failed:', error);
        
//         // Fallback: Generate simple data
//         const fallbackData = {};
//         formFields.forEach(field => {
//             fallbackData[field.name] = generateFallbackValue(field);
//         });
        
//         console.log('🔄 FALLBACK: Generated simple data for', Object.keys(fallbackData).length, 'fields');
//         return fallbackData;
//     }
// }

// function generateFallbackValue(field) {
//     const name = field.name.toLowerCase();
//     const label = (field.label || '').toLowerCase();
//     const timestamp = Date.now().toString().slice(-6);
    
//     if (name.includes('name') || label.includes('name')) {
//         return `Business Entity ${timestamp}`;
//     }
//     if (name.includes('email') || label.includes('email')) {
//         return `contact${timestamp}@business.com`;
//     }
//     if (name.includes('phone') || label.includes('phone')) {
//         return `+1-555-${Math.floor(1000000 + Math.random() * 9000000)}`;
//     }
//     if (name.includes('website') || label.includes('website')) {
//         return `https://business${timestamp}.com`;
//     }
//     if (field.type === 'number') {
//         return Math.floor(Math.random() * 1000000) + 1000;
//     }
    
//     return `Sample ${field.label || field.name} ${timestamp}`;
// }

// /**
//  * 🤖 Enhanced Form Field Filling
//  */
// async function fillFormFieldEnhanced(field, value) {
//     console.log(`📝 FILLING: ${field.name} = ${value}`);
    
//     const element = field.element;
    
//     // Scroll to field and highlight
//     element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     await sleep(200);
    
//     await highlightElement(element, `Filling: ${field.label || field.name}`);
    
//     // Focus on the element
//     element.focus();
//     await sleep(100);
    
//     // Handle different field types
//     if (field.type === 'checkbox') {
//         element.checked = !!value;
//         element.dispatchEvent(new Event('change', { bubbles: true }));
//     } else if (field.tagName === 'select') {
//         element.value = value;
//         element.dispatchEvent(new Event('change', { bubbles: true }));
//     } else if (field.tagName.startsWith('lightning-')) {
//         // Handle Lightning components
//         const innerInput = element.querySelector('input, textarea') || element;
//         innerInput.focus();
//         innerInput.value = value;
        
//         // Trigger Lightning events
//         element.dispatchEvent(new CustomEvent('change', { 
//             bubbles: true, 
//             detail: { value: value } 
//         }));
//     } else {
//         // Standard input/textarea
//         element.value = value;
//     }
    
//     // Trigger all necessary events
//     element.dispatchEvent(new Event('input', { bubbles: true }));
//     element.dispatchEvent(new Event('change', { bubbles: true }));
//     element.dispatchEvent(new Event('blur', { bubbles: true }));
    
//     // Additional events for Salesforce
//     element.dispatchEvent(new CustomEvent('fieldchange', { 
//         bubbles: true, 
//         detail: { value: value } 
//     }));
    
//     console.log(`✅ FILLED: ${field.name} successfully`);
// }

// /**
//  * 🎨 Highlight Element Function
//  */
// async function highlightElement(element, message) {
//     const originalStyle = element.style.cssText;
    
//     element.style.border = '3px solid #00ff00';
//     element.style.boxShadow = '0 0 10px #00ff00, inset 0 0 5px rgba(0, 255, 0, 0.2)';
//     element.style.backgroundColor = 'rgba(0, 255, 0, 0.1)';
//     element.style.transition = 'all 0.3s ease';
    
//     if (message) {
//         showToast(message, 1500);
//     }
    
//     setTimeout(() => {
//         element.style.cssText = originalStyle;
//     }, 2000);
// }

// /**
//  * 🤖 AI Select Option Function
//  */
// async function aiSelectOption(selector, value, description) {
//     console.log(`📋 AI Select: ${description} (${value})`);
    
//     const element = await findElement(selector);
//     if (!element) {
//         throw new Error(`Could not find select element: ${selector}`);
//     }
    
//     if (element.tagName === 'SELECT') {
//         element.value = value;
//         element.dispatchEvent(new Event('change', { bubbles: true }));
//     } else {
//         // Handle Lightning combobox
//         element.click();
//         await sleep(1000);
        
//         const option = document.querySelector(`[role="option"]:contains("${value}")`);
//         if (option) {
//             option.click();
//         } else {
//             throw new Error(`Could not find option: ${value}`);
//         }
//     }
// }

// /**
//  * 🤖 AI Handle Record Type Function
//  */
// async function aiHandleRecordType(recordType, description) {
//     console.log(`🎯 AI Record Type: ${description} (${recordType})`);
    
//     await sleep(3000);
    
//     // Check if record type modal appears
//     const modal = document.querySelector('.slds-modal[aria-labelledby*="recordType"], .slds-modal:has-text("Record Type")');
    
//     if (modal && isElementVisible(modal)) {
//         console.log('📋 Record type modal detected');
        
//         if (recordType && recordType !== 'default') {
//             // Select specific record type
//             const radioButton = modal.querySelector(`input[type="radio"] + label:contains("${recordType}")`);
//             if (radioButton) {
//                 radioButton.click();
//             }
//         }
        
//         // Click Next button
//         const nextButton = modal.querySelector('button[title="Next"], button:contains("Next")');
//         if (nextButton) {
//             nextButton.click();
//             await sleep(3000);
//         }
//     } else {
//         console.log('ℹ️ No record type modal detected - proceeding');
//     }
// }

// /**
//  * 🤖 Helper Functions
//  */

// async function findElement(selectors) {
//     const selectorArray = Array.isArray(selectors) ? selectors : [selectors];
    
//     for (const selector of selectorArray) {
//         const element = document.querySelector(selector);
//         if (element && isElementVisible(element)) {
//             return element;
//         }
//     }
    
//     return null;
// }

// async function findElementByText(selector) {
//     // Handle :has-text() and :contains() selectors
//     if (selector.includes(':has-text(') || selector.includes(':contains(')) {
//         const match = selector.match(/(.*):(?:has-text|contains)\(['"]([^'"]+)['"]\)/);
//         if (match) {
//             const baseSelector = match[1];
//             const text = match[2];
            
//             const elements = document.querySelectorAll(baseSelector || '*');
//             for (const element of elements) {
//                 if (element.textContent.includes(text) && isElementVisible(element)) {
//                     return element;
//                 }
//             }
//         }
//     }
    
//     return null;
// }

// async function findElementByFallback(selector, description) {
//     // Extract keywords from description for fallback search
//     const keywords = description.toLowerCase().split(' ');
    
//     // Look for buttons with matching text
//     if (description.toLowerCase().includes('button') || description.toLowerCase().includes('click')) {
//         const buttons = document.querySelectorAll('button, lightning-button, a');
//         for (const button of buttons) {
//             const text = button.textContent.toLowerCase();
//             if (keywords.some(keyword => text.includes(keyword)) && isElementVisible(button)) {
//                 return button;
//             }
//         }
//     }
    
//     return null;
// }

// async function clickElement(element, description) {
//     element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     await sleep(500);
    
//     // Visual highlight
//     const originalStyle = element.style.cssText;
//     element.style.border = '3px solid #00ff00';
//     element.style.boxShadow = '0 0 10px #00ff00';
    
//     setTimeout(() => {
//         element.style.cssText = originalStyle;
//     }, 2000);
    
//     element.focus();
//     element.click();
    
//     // Dispatch additional events for reliability
//     element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    
//     console.log(`✅ Clicked: ${description}`);
// }

// /**
//  * 🤖 AI Navigate Function (for direct URL navigation)
//  */
// async function aiNavigate(url, description) {
//     console.log(`🧭 AI Navigate: ${description} (${url})`);
    
//     if (url.startsWith('/')) {
//         const baseUrl = window.location.origin;
//         window.location.href = baseUrl + url;
//     } else {
//         window.location.href = url;
//     }
    
//     // This will cause a page refresh, so save state
//     const nextStepIndex = currentStepIndex + 1;
//     saveAutomationState({
//         isExecuting: true,
//         instruction: currentInstruction,
//         steps: executionSteps,
//         currentStepIndex: nextStepIndex
//     });
    
//     showToast('🧭 Navigating to new page...', 2000);
// }

// // Keep all existing helper functions and add enhanced error handling

// async function getAIFormData(formFields, context) {
//     // Legacy function - redirect to enhanced version
//     return await getAIFormDataEnhanced(formFields, context);
// }

// async function fillFormField(field, value) {
//     // Legacy function - redirect to enhanced version
//     return await fillFormFieldEnhanced(field, value);
// }

// function analyzeCurrentForm() {
//     // Legacy function - redirect to enhanced version
//     return analyzeCurrentFormEnhanced();
// }

// function detectPageType(url) {
//     if (url.includes('/new')) return 'New Record';
//     if (url.includes('/edit')) return 'Edit Record';
//     if (url.includes('/lightning/r/')) return 'Record Detail';
//     if (url.includes('/lightning/o/')) return 'Object List View';
//     return 'Unknown';
// }

// function getCurrentPageContext() {
//     const url = window.location.href;
//     const title = document.title;
    
//     // Detect current object
//     const objectMatch = url.match(/\/lightning\/[or]\/([^\/]+)/);
//     const currentObject = objectMatch ? objectMatch[1] : null;
    
//     // Find current form fields
//     const formFields = [];
//     document.querySelectorAll('input, lightning-input, textarea, lightning-textarea, select, lightning-combobox').forEach(field => {
//         const name = field.name || field.id || field.getAttribute('data-field-name');
//         if (name && isElementVisible(field)) {
//             formFields.push(name);
//         }
//     });
    
//     return {
//         url: url,
//         title: title,
//         isLoggedIn: !!document.querySelector('[data-aura-rendered-by], .slds-, lightning-'),
//         currentObject: currentObject,
//         currentFormFields: formFields,
//         recordContext: {}
//     };
// }

// function isElementVisible(element) {
//     if (!element) return false;
    
//     const rect = element.getBoundingClientRect();
//     const style = window.getComputedStyle(element);
    
//     return (
//         rect.width > 0 && 
//         rect.height > 0 &&
//         style.display !== 'none' &&
//         style.visibility !== 'hidden' &&
//         style.opacity !== '0'
//     );
// }

// function sleep(ms) {
//     return new Promise(resolve => setTimeout(resolve, ms));
// }

// function showToast(message, duration = 2000) {
//     let toast = document.getElementById('ai-toast');
//     if (!toast) {
//         toast = document.createElement('div');
//         toast.id = 'ai-toast';
//         Object.assign(toast.style, {
//             position: 'fixed', bottom: '20px', left: '20px',
//             padding: '12px 16px', background: 'rgba(0,0,0,0.9)',
//             color: '#fff', borderRadius: '8px',
//             fontFamily: 'system-ui, sans-serif', fontSize: '14px', 
//             zIndex: '999999', transition: 'opacity 0.3s',
//             maxWidth: '400px', whiteSpace: 'pre-line',
//             boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
//         });
//         document.body.appendChild(toast);
//     }
    
//     toast.textContent = message;
//     toast.style.opacity = '1';
    
//     clearTimeout(toast._timeout);
//     toast._timeout = setTimeout(() => {
//         toast.style.opacity = '0';
//     }, duration);
// }

// // Progress Sidebar Functions (simplified version)
// function createProgressSidebar(instruction) {
//     if (progressSidebar) {
//         progressSidebar.remove();
//     }

//     progressSidebar = document.createElement('div');
//     progressSidebar.innerHTML = `
//         <div style="position: fixed; top: 0; right: 0; width: 350px; height: 100vh; 
//                     background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
//                     color: white; z-index: 999999; padding: 20px; font-family: system-ui;
//                     box-shadow: -5px 0 20px rgba(0,0,0,0.3); overflow-y: auto;">
//             <h3 style="margin: 0 0 15px 0;">🤖 AI Automation</h3>
//             <p style="font-size: 13px; opacity: 0.9; margin-bottom: 20px;">${instruction}</p>
//             <div id="ai-progress-steps"></div>
//         </div>
//     `;
    
//     document.body.appendChild(progressSidebar);
    
//     // Initialize steps
//     const steps = [
//         '🔍 Analyzing Salesforce context',
//         '🤖 AI generating execution plan',
//         '⚡ Executing AI automation',
//         '📝 AI step execution...'
//     ];
    
//     const container = progressSidebar.querySelector('#ai-progress-steps');
//     steps.forEach((step, index) => {
//         const stepDiv = document.createElement('div');
//         stepDiv.id = `ai-step-${index}`;
//         stepDiv.style.cssText = 'margin-bottom: 10px; padding: 10px; background: rgba(255,255,255,0.1); border-radius: 5px;';
//         stepDiv.innerHTML = `<span style="opacity: 0.7;">${index + 1}.</span> ${step}`;
//         container.appendChild(stepDiv);
//     });
// }

// function updateProgressStep(stepIndex, status, description) {
//     const stepElement = document.getElementById(`ai-step-${stepIndex}`);
//     if (stepElement) {
//         if (status === 'executing') {
//             stepElement.style.background = 'rgba(255,255,0,0.3)';
//             stepElement.innerHTML = `<span>⚡</span> ${description}`;
//         } else if (status === 'completed') {
//             stepElement.style.background = 'rgba(0,255,0,0.3)';
//             stepElement.innerHTML = `<span>✅</span> ${description}`;
//         } else if (status === 'error') {
//             stepElement.style.background = 'rgba(255,0,0,0.3)';
//             stepElement.innerHTML = `<span>❌</span> ${description}`;
//         }
//     }
    
//     // Add dynamic steps for AI execution
//     if (stepIndex >= 3 && status === 'executing') {
//         const container = progressSidebar.querySelector('#ai-progress-steps');
//         let dynamicStep = document.getElementById(`ai-step-${stepIndex}`);
        
//         if (!dynamicStep) {
//             dynamicStep = document.createElement('div');
//             dynamicStep.id = `ai-step-${stepIndex}`;
//             dynamicStep.style.cssText = 'margin-bottom: 10px; padding: 10px; background: rgba(255,255,255,0.1); border-radius: 5px;';
//             container.appendChild(dynamicStep);
//         }
        
//         dynamicStep.style.background = 'rgba(255,255,0,0.3)';
//         dynamicStep.innerHTML = `<span>⚡</span> ${description}`;
//     }
// }

// function showProgressCompletion() {
//     const container = progressSidebar.querySelector('#ai-progress-steps');
    
//     const completionDiv = document.createElement('div');
//     completionDiv.style.cssText = 'margin-top: 20px; padding: 15px; background: rgba(0,255,0,0.3); border-radius: 10px; text-align: center;';
//     completionDiv.innerHTML = `
//         <div style="font-size: 24px; margin-bottom: 10px;">🎉</div>
//         <div style="font-weight: bold;">AI Automation Complete!</div>
//         <div style="font-size: 12px; margin-top: 10px; opacity: 0.8;">All steps executed successfully</div>
//     `;
    
//     container.appendChild(completionDiv);
    
//     // Auto-hide sidebar after delay
//     setTimeout(() => {
//         if (progressSidebar) {
//             progressSidebar.style.transition = 'transform 0.5s ease';
//             progressSidebar.style.transform = 'translateX(100%)';
//             setTimeout(() => {
//                 if (progressSidebar) progressSidebar.remove();
//             }, 500);
//         }
//     }, 8000);
// }

// console.log('✅ 🤖 AI-Powered Salesforce Automation with PERSISTENT EXECUTION loaded successfully!');
// console.log('🔄 PERSISTENCE: Automation will continue through page refreshes and navigation');
// console.log('🤖 GEMINI AI: Ready to understand natural language and execute Salesforce automation');

// CONTENT SCRIPT - Enhanced Object Detection and Page Monitoring
// console.log('CONTENT: Enhanced Salesforce content script loaded');

// // Global state for page monitoring
// let lastUrl = window.location.href;
// let pageLoadTime = Date.now();

// // Enhanced page change detection
// function detectPageChange() {
//     const currentUrl = window.location.href;
//     if (currentUrl !== lastUrl) {
//         console.log('CONTENT: Page changed from', lastUrl, 'to', currentUrl);
//         lastUrl = currentUrl;
//         pageLoadTime = Date.now();
        
//         // Notify background script of page change
//         notifyPageChange(currentUrl);
        
//         // Enhanced page analysis after change
//         setTimeout(() => {
//             analyzePageForObjects();
//         }, 2000);
//     }
// }

// // Monitor for page changes (Salesforce is a SPA)
// function startPageMonitoring() {
//     // Monitor URL changes
//     const originalPushState = history.pushState;
//     const originalReplaceState = history.replaceState;
    
//     history.pushState = function() {
//         originalPushState.apply(history, arguments);
//         detectPageChange();
//     };
    
//     history.replaceState = function() {
//         originalReplaceState.apply(history, arguments);
//         detectPageChange();
//     };
    
//     // Monitor popstate events
//     window.addEventListener('popstate', detectPageChange);
    
//     // Monitor DOM changes that might indicate page changes
//     const observer = new MutationObserver((mutations) => {
//         let significantChange = false;
        
//         mutations.forEach((mutation) => {
//             // Check for significant DOM changes that indicate page navigation
//             if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
//                 for (const node of mutation.addedNodes) {
//                     if (node.nodeType === 1 && ( // Element node
//                         node.classList?.contains('slds-page-header') ||
//                         node.classList?.contains('recordEditContainer') ||
//                         node.classList?.contains('listViewContainer') ||
//                         node.querySelector?.('.slds-page-header, .recordEditContainer, .listViewContainer')
//                     )) {
//                         significantChange = true;
//                         break;
//                     }
//                 }
//             }
//         });
        
//         if (significantChange) {
//             detectPageChange();
//         }
//     });
    
//     observer.observe(document.body, {
//         childList: true,
//         subtree: true
//     });
    
//     console.log('CONTENT: Page monitoring started');
// }

// // Notify background script of page changes
// function notifyPageChange(url) {
//     try {
//         chrome.runtime.sendMessage({
//             type: 'PAGE_CHANGED',
//             url: url,
//             timestamp: Date.now(),
//             pageType: determinePageType(url)
//         });
//     } catch (error) {
//         console.log('CONTENT: Could not notify background of page change:', error);
//     }
// }

// // Enhanced page type determination
// function determinePageType(url) {
//     if (url.includes('/lightning/setup/')) {
//         return 'setup';
//     } else if (url.includes('/lightning/o/') && url.includes('/list')) {
//         return 'list';
//     } else if (url.includes('/lightning/o/') && url.includes('/new')) {
//         return 'new';
//     } else if (url.includes('/lightning/r/') && url.includes('/edit')) {
//         return 'edit';
//     } else if (url.includes('/lightning/r/')) {
//         return 'detail';
//     } else if (url.includes('/lightning/page/home')) {
//         return 'home';
//     } else {
//         return 'unknown';
//     }
// }

// // Analyze current page for available objects
// function analyzePageForObjects() {
//     const pageType = determinePageType(window.location.href);
    
//     console.log('CONTENT: Analyzing page type:', pageType);
    
//     // Different analysis strategies based on page type
//     switch (pageType) {
//         case 'setup':
//             analyzeSetupPage();
//             break;
//         case 'list':
//         case 'new':
//         case 'edit':
//         case 'detail':
//             analyzeObjectPage();
//             break;
//         case 'home':
//             analyzeHomePage();
//             break;
//         default:
//             console.log('CONTENT: Unknown page type, skipping analysis');
//     }
// }

// function analyzeSetupPage() {
//     console.log('CONTENT: Analyzing Setup page for custom objects...');
    
//     // Look for custom objects in setup
//     const customObjectLinks = document.querySelectorAll('a[href*="CustomObjects"], a[title*="Custom Object"]');
//     const objectManagerLinks = document.querySelectorAll('a[href*="ObjectManager"]');
    
//     if (customObjectLinks.length > 0 || objectManagerLinks.length > 0) {
//         console.log('CONTENT: Found custom object management areas');
        
//         // Could potentially extract custom object names from the page
//         // This would require more specific selectors based on the setup page structure
//     }
// }

// function analyzeObjectPage() {
//     console.log('CONTENT: Analyzing object page...');
    
//     // Extract current object from URL
//     const urlMatch = window.location.href.match(/\/lightning\/[or]\/([^\/]+)/);
//     if (urlMatch) {
//         const currentObject = urlMatch[1];
//         console.log('CONTENT: Current object:', currentObject);
        
//         // Analyze related lists if on detail page
//         if (window.location.href.includes('/lightning/r/')) {
//             analyzeRelatedLists();
//         }
//     }
// }

// function analyzeRelatedLists() {
//     console.log('CONTENT: Analyzing related lists...');
    
//     // Wait for related tab content to load
//     setTimeout(() => {
//         const relatedListHeaders = document.querySelectorAll('.slds-card__header h3, .listRelatedObject h3');
//         const relatedObjects = [];
        
//         relatedListHeaders.forEach(header => {
//             const text = header.textContent?.trim().replace(/\(\d+\)$/, '').trim();
//             if (text && text.length > 0) {
//                 relatedObjects.push(text);
//             }
//         });
        
//         if (relatedObjects.length > 0) {
//             console.log('CONTENT: Found related objects:', relatedObjects);
            
//             // Store this information for potential use
//             window.salesforceRelatedObjects = relatedObjects;
//         }
//     }, 2000);
// }

// function analyzeHomePage() {
//     console.log('CONTENT: Analyzing home page...');
    
//     // Look for recently accessed objects
//     const recentItems = document.querySelectorAll('.slds-card .slds-media__body, .recentlyViewed');
//     const recentObjects = new Set();
    
//     recentItems.forEach(item => {
//         const text = item.textContent?.trim();
//         if (text) {
//             // Extract potential object names from recent items
//             const words = text.split(/\s+/);
//             words.forEach(word => {
//                 if (word.length > 3 && /^[A-Z]/.test(word)) {
//                     recentObjects.add(word);
//                 }
//             });
//         }
//     });
    
//     if (recentObjects.size > 0) {
//         console.log('CONTENT: Found recent objects:', Array.from(recentObjects));
//         window.salesforceRecentObjects = Array.from(recentObjects);
//     }
// }

// // Enhanced error display system for content script
// function createEnhancedErrorDisplay(errorData) {
//     // Remove existing error displays
//     const existingError = document.getElementById('sf-automation-error');
//     if (existingError) {
//         existingError.remove();
//     }
    
//     const errorContainer = document.createElement('div');
//     errorContainer.id = 'sf-automation-error';
//     errorContainer.style.cssText = `
//         position: fixed;
//         top: 0;
//         left: 0;
//         right: 0;
//         z-index: 999999;
//         background: linear-gradient(135deg, #dc3545, #c82333);
//         color: white;
//         padding: 20px;
//         font-family: 'Segoe UI', Arial, sans-serif;
//         font-size: 14px;
//         border-bottom: 4px solid #a71e2a;
//         box-shadow: 0 4px 20px rgba(220, 53, 69, 0.4);
//         animation: slideDown 0.5s ease;
//     `;
    
//     // Add CSS animation
//     if (!document.getElementById('sf-error-styles')) {
//         const style = document.createElement('style');
//         style.id = 'sf-error-styles';
//         style.textContent = `
//             @keyframes slideDown {
//                 from { transform: translateY(-100%); }
//                 to { transform: translateY(0); }
//             }
//             @keyframes fadeOut {
//                 from { opacity: 1; transform: translateY(0); }
//                 to { opacity: 0; transform: translateY(-20px); }
//             }
//         `;
//         document.head.appendChild(style);
//     }
    
//     const availableObjectsList = errorData.availableObjects && errorData.availableObjects.length > 0 ?
//         `<div style="margin-top: 15px; padding: 15px; background: rgba(255,255,255,0.1); border-radius: 8px;">
//             <div style="font-weight: 600; margin-bottom: 10px; font-size: 13px;">Available Objects in Your Org:</div>
//             <div style="max-height: 120px; overflow-y: auto; font-size: 11px; line-height: 1.5;">
//                 <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 4px;">
//                     ${errorData.availableObjects.slice(0, 50).map(obj => 
//                         `<div style="padding: 4px 8px; background: rgba(255,255,255,0.1); border-radius: 4px; text-align: center;">${obj}</div>`
//                     ).join('')}
//                 </div>
//                 ${errorData.availableObjects.length > 50 ? 
//                     `<div style="text-align: center; margin-top: 8px; opacity: 0.8;">...and ${errorData.availableObjects.length - 50} more</div>` : ''}
//             </div>
//         </div>` : 
//         '<div style="margin-top: 10px; font-size: 12px; opacity: 0.9;">No objects found in App Launcher. Please check your permissions.</div>';
    
//     errorContainer.innerHTML = `
//         <div style="display: flex; justify-content: between; align-items: flex-start;">
//             <div style="flex: 1; margin-right: 15px;">
//                 <div style="display: flex; align-items: center; margin-bottom: 12px;">
//                     <div style="font-size: 24px; margin-right: 12px;">⚠️</div>
//                     <div>
//                         <div style="font-weight: 700; font-size: 16px;">Object Validation Failed</div>
//                         <div style="font-size: 11px; opacity: 0.9; margin-top: 2px;">Salesforce AI Automation</div>
//                     </div>
//                 </div>
                
//                 <div style="margin-bottom: 12px; line-height: 1.5;">
//                     The object <strong>"${errorData.objectName}"</strong> was not found in your Salesforce org's App Launcher.
//                 </div>
                
//                 <div style="font-size: 12px; opacity: 0.9; margin-bottom: 8px;">
//                     <strong>Suggestions:</strong>
//                 </div>
//                 <ul style="font-size: 11px; margin: 0 0 0 15px; padding: 0; opacity: 0.9;">
//                     <li>Check the spelling of the object name</li>
//                     <li>Verify you have access to this object type</li>
//                     <li>Use one of the available objects listed below</li>
//                     <li>Contact your Salesforce administrator if this object should be available</li>
//                 </ul>
                
//                 ${availableObjectsList}
//             </div>
            
//             <div style="flex-shrink: 0;">
//                 <button onclick="this.closest('#sf-automation-error').style.animation='fadeOut 0.3s ease'; setTimeout(() => this.closest('#sf-automation-error')?.remove(), 300);" 
//                         style="
//                             background: rgba(255,255,255,0.2);
//                             border: 1px solid rgba(255,255,255,0.3);
//                             color: white;
//                             padding: 8px 12px;
//                             border-radius: 6px;
//                             cursor: pointer;
//                             font-size: 12px;
//                             font-weight: 500;
//                             transition: all 0.2s ease;
//                         "
//                         onmouseover="this.style.background='rgba(255,255,255,0.3)'"
//                         onmouseout="this.style.background='rgba(255,255,255,0.2)'">
//                     Close
//                 </button>
//             </div>
//         </div>
//     `;
    
//     document.body.appendChild(errorContainer);
    
//     // Auto-remove after 20 seconds
//     setTimeout(() => {
//         if (errorContainer.parentNode) {
//             errorContainer.style.animation = 'fadeOut 0.5s ease';
//             setTimeout(() => {
//                 errorContainer.remove();
//             }, 500);
//         }
//     }, 20000);
    
//     console.log('CONTENT: Object validation error displayed');
// }

// // Listen for messages from popup/background
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//     console.log('CONTENT: Message received:', message);
    
//     switch (message.type) {
//         case 'SHOW_OBJECT_ERROR':
//             createEnhancedErrorDisplay(message.data);
//             sendResponse({ success: true });
//             break;
            
//         case 'GET_PAGE_INFO':
//             const pageInfo = {
//                 url: window.location.href,
//                 title: document.title,
//                 pageType: determinePageType(window.location.href),
//                 hasForm: !!document.querySelector('.recordEditContainer, .slds-form, lightning-record-edit-form'),
//                 timestamp: Date.now()
//             };
//             sendResponse({ success: true, data: pageInfo });
//             break;
            
//         case 'PING':
//             sendResponse({ success: true, message: 'Content script active' });
//             break;
            
//         default:
//             console.log('CONTENT: Unknown message type:', message.type);
//     }
// });

// // Enhanced initialization
// function initializeContentScript() {
//     console.log('CONTENT: Initializing enhanced content script...');
    
//     // Start monitoring
//     startPageMonitoring();
    
//     // Initial page analysis
//     setTimeout(() => {
//         analyzePageForObjects();
//     }, 1000);
    
//     // Notify background that content script is ready
//     try {
//         chrome.runtime.sendMessage({
//             type: 'CONTENT_SCRIPT_READY',
//             url: window.location.href,
//             pageType: determinePageType(window.location.href),
//             timestamp: Date.now()
//         });
//     } catch (error) {
//         console.log('CONTENT: Could not notify background script:', error);
//     }
    
//     console.log('CONTENT: Enhanced content script initialization complete');
// }

// // Salesforce-specific object detection
// function detectSalesforceObjects() {
//     const detectedObjects = new Set();
    
//     // Strategy 1: Extract from page title
//     const titleMatch = document.title.match(/(\w+)\s*\|\s*Salesforce/);
//     if (titleMatch) {
//         detectedObjects.add(titleMatch[1]);
//     }
    
//     // Strategy 2: Extract from URL
//     const urlMatch = window.location.href.match(/\/lightning\/[or]\/([^\/]+)/);
//     if (urlMatch) {
//         detectedObjects.add(urlMatch[1]);
//     }
    
//     // Strategy 3: Extract from breadcrumbs
//     const breadcrumbs = document.querySelectorAll('.slds-breadcrumb__item, .breadcrumb-item');
//     breadcrumbs.forEach(crumb => {
//         const text = crumb.textContent?.trim();
//         if (text && /^[A-Z][a-zA-Z]+$/.test(text)) {
//             detectedObjects.add(text);
//         }
//     });
    
//     // Strategy 4: Extract from page headers
//     const pageHeaders = document.querySelectorAll('.slds-page-header h1, .page-header h1');
//     pageHeaders.forEach(header => {
//         const text = header.textContent?.trim();
//         if (text) {
//             const words = text.split(/\s+/);
//             words.forEach(word => {
//                 if (/^[A-Z][a-zA-Z]+$/.test(word) && word.length > 3) {
//                     detectedObjects.add(word);
//                 }
//             });
//         }
//     });
    
//     return Array.from(detectedObjects);
// }

// // Enhanced error handling for automation failures
// function handleAutomationError(error, context) {
//     console.error('CONTENT: Automation error occurred:', error, context);
    
//     // Create user-friendly error notification
//     const errorNotification = document.createElement('div');
//     errorNotification.style.cssText = `
//         position: fixed;
//         bottom: 20px;
//         right: 20px;
//         z-index: 999998;
//         background: linear-gradient(135deg, #dc3545, #c82333);
//         color: white;
//         padding: 15px 20px;
//         border-radius: 10px;
//         font-family: 'Segoe UI', Arial, sans-serif;
//         font-size: 13px;
//         max-width: 350px;
//         box-shadow: 0 6px 25px rgba(220, 53, 69, 0.4);
//         border: 2px solid rgba(255,255,255,0.2);
//         animation: slideInRight 0.4s ease;
//     `;
    
//     errorNotification.innerHTML = `
//         <div style="display: flex; align-items: flex-start;">
//             <div style="font-size: 20px; margin-right: 12px; flex-shrink: 0;">❌</div>
//             <div style="flex: 1;">
//                 <div style="font-weight: 600; margin-bottom: 8px;">Automation Failed</div>
//                 <div style="font-size: 12px; line-height: 1.4; margin-bottom: 10px;">
//                     ${error.message || 'An unexpected error occurred during automation'}
//                 </div>
//                 <div style="text-align: right;">
//                     <button onclick="this.closest('div[style*=\"position: fixed\"]').remove()" 
//                             style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 6px 10px; border-radius: 4px; cursor: pointer; font-size: 11px;">
//                         Dismiss
//                     </button>
//                 </div>
//             </div>
//         </div>
//     `;
    
//     // Add animation CSS if not exists
//     if (!document.getElementById('error-animations')) {
//         const style = document.createElement('style');
//         style.id = 'error-animations';
//         style.textContent = `
//             @keyframes slideInRight {
//                 from { transform: translateX(100%); opacity: 0; }
//                 to { transform: translateX(0); opacity: 1; }
//             }
//         `;
//         document.head.appendChild(style);
//     }
    
//     document.body.appendChild(errorNotification);
    
//     // Auto-remove after 10 seconds
//     setTimeout(() => {
//         if (errorNotification.parentNode) {
//             errorNotification.style.animation = 'slideInRight 0.4s ease reverse';
//             setTimeout(() => {
//                 errorNotification.remove();
//             }, 400);
//         }
//     }, 10000);
// }

// // Utility function to check if Salesforce is fully loaded
// function isSalesforceFullyLoaded() {
//     // Check for key Salesforce UI elements
//     const indicators = [
//         '.slds-global-header',
//         '.slds-context-bar',
//         '.oneHeader',
//         '.appLauncher',
//         '.slds-icon-waffle'
//     ];
    
//     return indicators.some(selector => document.querySelector(selector) !== null);
// }

// // Wait for Salesforce to be ready before initializing
// function waitForSalesforceReady() {
//     if (isSalesforceFullyLoaded()) {
//         initializeContentScript();
//     } else {
//         console.log('CONTENT: Waiting for Salesforce to load...');
//         const checkInterval = setInterval(() => {
//             if (isSalesforceFullyLoaded()) {
//                 clearInterval(checkInterval);
//                 initializeContentScript();
//             }
//         }, 1000);
        
//         // Timeout after 30 seconds
//         setTimeout(() => {
//             clearInterval(checkInterval);
//             console.log('CONTENT: Timeout waiting for Salesforce, initializing anyway...');
//             initializeContentScript();
//         }, 30000);
//     }
// }

// // Start when DOM is ready
// if (document.readyState === 'loading') {
//     document.addEventListener('DOMContentLoaded', waitForSalesforceReady);
// } else {
//     waitForSalesforceReady();
// }

// console.log('CONTENT: Enhanced Salesforce content script setup complete');

