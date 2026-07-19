import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { errorEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('remove')
  .setDescription('حذف أغنية من قائمة الانتظار')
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

  queue.removeTrack(track);
  return interaction.reply({ embeds: [successEmbed(`تم حذف **${track.title}** من القائمة 🗑️`)] });
}
