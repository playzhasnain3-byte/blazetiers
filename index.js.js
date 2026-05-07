const {
Client,
GatewayIntentBits,
SlashCommandBuilder,
REST,
Routes
} = require("discord.js");

const admin = require("firebase-admin");

const serviceAccount = require("./firebase-key.json");

admin.initializeApp({
 credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const client = new Client({
 intents:[GatewayIntentBits.Guilds]
});

const TOKEN = "MTUwMTQ4NjQwMzc5ODk1ODEzMg.GfsDcl.jbxuRusGMGaOXSjj-r9jk8zYcNNNG1YdzhrxMs";
const CLIENT_ID = "1501486403798958132";

const commands = [

new SlashCommandBuilder()
.setName("result")
.setDescription("Add result")
.addStringOption(o=>
 o.setName("ign")
 .setDescription("Player IGN")
 .setRequired(true))

.addStringOption(o=>
 o.setName("region")
 .setDescription("Region")
 .setRequired(true))

.addStringOption(o=>
 o.setName("previous-tier")
 .setDescription("Previous Tier")
 .setRequired(true))

.addStringOption(o=>
 o.setName("tier-earned")
 .setDescription("New Tier")
 .setRequired(true))

.addStringOption(o=>
 o.setName("gamemode")
 .setDescription("Gamemode")
 .setRequired(true))

].map(c=>c.toJSON());

const rest = new REST({version:"10"}).setToken(TOKEN);

(async()=>{

 await rest.put(
  Routes.applicationCommands(CLIENT_ID),
  {body:commands}
 );

 console.log("Slash command loaded");

})();

client.on("interactionCreate", async interaction=>{

 if(!interaction.isChatInputCommand()) return;

 if(interaction.commandName==="result"){

  const ign = interaction.options.getString("ign");
  const region = interaction.options.getString("region");
  const tier = interaction.options.getString("tier-earned");
  const gamemode = interaction.options.getString("gamemode");

  const ref = db.collection("players").doc(ign);

  const snap = await ref.get();

  if(!snap.exists){

   await ref.set({
    username: ign,
    region: region,
    gamemodes:[
     {
      mode: gamemode,
      tier: tier
     }
    ]
   });

  } else {

   let data = snap.data();

   let gamemodes = data.gamemodes || [];

   let existing = gamemodes.find(
    g=>g.mode===gamemode
   );

   if(existing){

    existing.tier = tier;

   } else {

    gamemodes.push({
     mode: gamemode,
     tier: tier
    });

   }

   await ref.update({
    region: region,
    gamemodes: gamemodes
   });

  }

  await interaction.reply(
   `✅ ${ign} updated in leaderboard`
  );

 }

});

client.login(TOKEN);