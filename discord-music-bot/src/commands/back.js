import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { errorEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder().setName('back').setDescription('الرجوع للأغنية السابقة');

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  if (!queue.history.previousTrack) {
    return interaction.reply({ embeds: [errorEmbed('ما فيه أغنية سابقة.')], ephemeral: true });
  }

  await queue.history.back();
  return interaction.reply({ embeds: [successEmbed('رجعنا للأغنية السابقة ⏮️')] });
}
