import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { infoEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('volume')
  .setDescription('عرض أو تغيير مستوى الصوت (1-100)')
  .addIntegerOption((opt) =>
    opt.setName('level').setDescription('مستوى الصوت الجديد').setMinValue(1).setMaxValue(100),
  );

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  const level = interaction.options.getInteger('level');
  if (level === null) {
    return interaction.reply({ embeds: [infoEmbed(`مستوى الصوت الحالي: **${queue.node.volume}%**`)] });
  }

  queue.node.setVolume(level);
  return interaction.reply({ embeds: [successEmbed(`تم ضبط الصوت على **${level}%** 🔊`)] });
}
