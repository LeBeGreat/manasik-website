import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error('❌ لازم تحط DISCORD_TOKEN و CLIENT_ID في ملف .env أول.');
  process.exit(1);
}

const commands = [];
for (const file of readdirSync(join(__dirname, 'commands')).filter((f) => f.endsWith('.js'))) {
  const command = await import(pathToFileURL(join(__dirname, 'commands', file)).href);
  commands.push(command.data.toJSON());
}

const rest = new REST().setToken(DISCORD_TOKEN);

try {
  console.log(`⏳ جاري تسجيل ${commands.length} أمر...`);
  if (GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
    console.log(`✅ تم تسجيل الأوامر في السيرفر ${GUILD_ID} (فوري).`);
  } else {
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log('✅ تم تسجيل الأوامر عالمياً (قد يأخذ حتى ساعة حتى تظهر).');
  }
} catch (error) {
  console.error('❌ فشل تسجيل الأوامر:', error);
  process.exit(1);
}
