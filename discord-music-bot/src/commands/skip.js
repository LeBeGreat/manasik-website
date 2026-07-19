import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder().setName('skip').setDescription('تخطي الأغنية الحالية');

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  const skipped = queue.currentTrack;
  queue.node.skip();
  return interaction.reply({ embeds: [successEmbed(`تم تخطي **${skipped.title}**.`)] });
}
