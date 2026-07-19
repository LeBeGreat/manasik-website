import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { COLORS, controlButtons } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('nowplaying')
  .setDescription('عرض الأغنية الحالية مع شريط التقدم');

export async function execute(interaction) {
  const queue = requireQueue(interaction, { dj: false });
  if (!queue) return;

  const track = queue.currentTrack;
  const progress = queue.node.createProgressBar();

  const embed = new EmbedBuilder()
    .setColor(COLORS.main)
    .setAuthor({ name: '🎶 يتم التشغيل الآن' })
    .setTitle(track.title)
    .setURL(track.url)
    .setThumbnail(track.thumbnail || null)
    .setDescription(progress)
    .addFields(
      { name: '🎤 الفنان', value: track.author || 'غير معروف', inline: true },
      { name: '🔊 الصوت', value: `${queue.node.volume}%`, inline: true },
      { name: '🙋 طلبها', value: `${track.requestedBy ?? 'غير معروف'}`, inline: true },
    );

  return interaction.reply({ embeds: [embed], components: [controlButtons(queue)] });
}
