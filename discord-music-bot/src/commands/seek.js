import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { errorEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('seek')
  .setDescription('الانتقال لدقيقة معينة من الأغنية')
  .addStringOption((opt) =>
    opt.setName('time').setDescription('الوقت مثل 1:30 أو 90 (بالثواني)').setRequired(true),
  );

function parseTime(input) {
  const parts = input.trim().split(':').map(Number);
  if (parts.some(Number.isNaN)) return null;
  if (parts.length === 1) return parts[0] * 1000;
  if (parts.length === 2) return (parts[0] * 60 + parts[1]) * 1000;
  if (parts.length === 3) return (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000;
  return null;
}

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  const ms = parseTime(interaction.options.getString('time', true));
  if (ms === null || ms > queue.currentTrack.durationMS) {
    return interaction.reply({
      embeds: [errorEmbed('وقت غير صحيح. اكتبه مثل `1:30` أو `90`.')],
      ephemeral: true,
    });
  }

  await queue.node.seek(ms);
  return interaction.reply({
    embeds: [successEmbed(`تم الانتقال إلى **${interaction.options.getString('time')}** ⏩`)],
  });
}
