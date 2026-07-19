import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('stop')
  .setDescription('إيقاف التشغيل ومسح الطابور والخروج من الروم');

export async function execute(interaction) {
  const queue = requireQueue(interaction, { needCurrent: false });
  if (!queue) return;

  queue.delete();
  return interaction.reply({ embeds: [successEmbed('تم إيقاف التشغيل ومسح الطابور. مع السلامة! 👋')] });
}
