import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { errorEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('jump')
  .setDescription('القفز مباشرة لأغنية معينة في القائمة')
  .addIntegerOption((opt) =>
    opt.setName('position').setDescription('رقم الأغنية في القائمة (شوفه بـ /queue)').setRequired(true).setMinValue(1),
  );

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  const position = interaction.options.getInteger('position', true);
  const track = queue.tracks.at(position - 1);
  if (!track) {
    return interaction.reply({ embeds: [errorEmbed(`ما فيه أغنية برقم **${position}**.`)], ephemeral: true });
  }

  queue.node.skipTo(track);
  return interaction.reply({ embeds: [successEmbed(`قفزنا إلى **${track.title}** ⏭️`)] });
}
