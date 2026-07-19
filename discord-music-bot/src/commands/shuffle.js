import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { errorEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder().setName('shuffle').setDescription('خلط ترتيب قائمة الانتظار');

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  if (queue.tracks.size < 2) {
    return interaction.reply({ embeds: [errorEmbed('ما فيه أغاني كافية للخلط.')], ephemeral: true });
  }

  queue.tracks.shuffle();
  return interaction.reply({ embeds: [successEmbed(`تم خلط **${queue.tracks.size}** أغنية 🔀`)] });
}
