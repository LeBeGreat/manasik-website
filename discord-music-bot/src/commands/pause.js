import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder().setName('pause').setDescription('إيقاف الأغنية مؤقتاً');

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  queue.node.setPaused(true);
  return interaction.reply({ embeds: [successEmbed('تم الإيقاف المؤقت ⏸️ — استخدم `/resume` للإكمال.')] });
}
