import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('clear')
  .setDescription('مسح قائمة الانتظار مع إبقاء الأغنية الحالية');

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  const count = queue.tracks.size;
  queue.tracks.clear();
  return interaction.reply({ embeds: [successEmbed(`تم مسح **${count}** أغنية من القائمة 🧹`)] });
}
