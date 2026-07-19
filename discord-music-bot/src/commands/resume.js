import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder().setName('resume').setDescription('إكمال التشغيل بعد الإيقاف المؤقت');

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  queue.node.setPaused(false);
  return interaction.reply({ embeds: [successEmbed('تم إكمال التشغيل ▶️')] });
}
