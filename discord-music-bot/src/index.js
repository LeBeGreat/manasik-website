import 'dotenv/config';
import { Client, Collection, GatewayIntentBits, ActivityType } from 'discord.js';
import { Player } from 'discord-player';
import { DefaultExtractors } from '@discord-player/extractor';
import { YoutubeiExtractor } from 'discord-player-youtubei';
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { registerPlayerEvents } from './events/player.js';
import { handleMusicButton } from './events/buttons.js';
import { errorEmbed } from './utils/embeds.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

if (!process.env.DISCORD_TOKEN) {
  console.error('❌ ما فيه توكن! انسخ .env.example إلى .env وحط التوكن فيه.');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
});

client.commands = new Collection();
for (const file of readdirSync(join(__dirname, 'commands')).filter((f) => f.endsWith('.js'))) {
  const command = await import(pathToFileURL(join(__dirname, 'commands', file)).href);
  client.commands.set(command.data.name, command);
}

const player = new Player(client);
registerPlayerEvents(player);
await player.extractors.register(YoutubeiExtractor, {});
await player.extractors.loadMulti(DefaultExtractors);

client.once('clientReady', () => {
  console.log(`✅ تم تسجيل الدخول: ${client.user.tag}`);
  console.log(`📊 عدد السيرفرات: ${client.guilds.cache.size}`);
  client.user.setActivity({ name: '/play 🎵', type: ActivityType.Listening });
});

client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isButton() && interaction.customId.startsWith('music:')) {
      return await handleMusicButton(interaction);
    }

    if (interaction.isAutocomplete()) {
      const command = client.commands.get(interaction.commandName);
      if (command?.autocomplete) await command.autocomplete(interaction);
      return;
    }

    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    await command.execute(interaction);
  } catch (error) {
    console.error(`خطأ في التفاعل (${interaction.commandName ?? interaction.customId}):`, error);
    const payload = { embeds: [errorEmbed('صار خطأ غير متوقع، حاول مرة ثانية.')], ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(payload).catch(() => {});
    } else if (interaction.isRepliable()) {
      await interaction.reply(payload).catch(() => {});
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
