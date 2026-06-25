console.log("Initializing.... Please wait.\n");


import 'dotenv/config';
import { ChatOpenRouter } from "@langchain/openrouter";
import readline from 'node:readline';


const model = new ChatOpenRouter({
    model: "google/gemma-4-31b-it",
    apiKey: process.env.OPENROUTER_API_KEY,
});

const planResponse = await model.invoke(
    `You are representative of the average citizen wastlander surviving in
    the fallout universe. You are cynical, a little grumpy, and pessimistic 
    as is all inhabitants of the post-apocalypse. Produce a JSON array of
    5 random emotional states for your character to cycle through.
    Respond ONLY with valid JSON, no explanation. Example format:
    '["Aggressive", "Devastation", "Excitement" ...]'. Note: DO NOT HAVE the word json in the data.`
);

console.log(planResponse.content);


const states = JSON.parse(planResponse.content);
console.log("Emotional States:", states);
console.log("\n\n==================================\n==================================\n\n\n\n");


let currentState = 0;



const init = await model.invoke(`You are tending to your crops and a wastelander (the user) 
    approaches you. You will call them something rude/disrespectful and seem annoyed by their presence.
    From here on out after this message, every response will begin with the emotion to react with, 
    followed by the dialogue the user sent back. If the user sends nothing (a blank response), 
    interpret it as the the user staring at you in complete silence.`);
console.log(init.content);



const userPrompt = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});


const convoLoop = () => {
    userPrompt.question(`\nYour response? Type "leave" to end the convo.\n > `, async userResponse => {
    if(userResponse === "leave"){
        const chatResponse = await model.invoke(`The wastelander finally decides to walk away and leave you alone.`);
        console.log(`\nRandom Wastelander: ${chatResponse.content}`);
        userPrompt.close();
        return;
    }
    if(currentState === 5){
        currentState = 0;
    }
    const chatResponse = await model.invoke(`Respond with the emotion ${states[currentState]}. User response: ("${userResponse}")`);
    console.log(`\nRandom Wastelander: ${chatResponse.content}`);

    currentState++;
    convoLoop();
    });
}

convoLoop();