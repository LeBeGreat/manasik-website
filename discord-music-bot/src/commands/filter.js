import { SlashCommandBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('filter')
  .setDescription('تفعيل/إيقاف فلتر صوتي')
  .addStringOption((opt) =>
    opt
      .setName('name')
      .setDescription('الفلتر')
      .setRequired(true)
      .addChoices(
        { name: '🎛️ Bassboost', value: 'bassboost' },
        { name: '🌙 Nightcore', value: 'nightcore' },
        { name: '🌊 Vaporwave', value: 'vaporwave' },
        { name: '🎧 8D', value: '8D' },
        { name: '🎤 Karaoke', value: 'karaoke' },
        { name: '🚫 إيقاف كل الفلاتر', value: 'off' },
      ),
  );

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  await interaction.deferReply();
  const name = interaction.options.getString('name', true);

  if (name === 'off') {
    await queue.filters.ffmpeg.setFilters(false);
    return interaction.editReply({ embeds: [successEmbed('تم إيقاف كل الفلاتر.')] });
  }

  await queue.filters.ffmpeg.toggle(name);
  const enabled = queue.filters.ffmpeg.isEnabled(name);
  return interaction.editReply({
    embeds: [successEmbed(`فلتر **${name}** الآن ${enabled ? 'مفعّل ✨' : 'متوقف'}.`)],
  });
}
