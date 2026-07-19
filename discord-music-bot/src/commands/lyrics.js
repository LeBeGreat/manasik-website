import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { useMainPlayer, useQueue } from 'discord-player';
import { COLORS, errorEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('lyrics')
  .setDescription('عرض كلمات الأغنية')
  .addStringOption((opt) =>
    opt.setName('song').setDescription('اسم الأغنية (اتركه فارغ لكلمات الأغنية الحالية)'),
  );

export async function execute(interaction) {
  const player = useMainPlayer();
  const queue = useQueue(interaction.guildId);

  const query =
    interaction.options.getString('song') ??
    (queue?.currentTrack ? `${queue.currentTrack.title} ${queue.currentTrack.author ?? ''}` : null);

  if (!query) {
    return interaction.reply({
      embeds: [errorEmbed('اكتب اسم أغنية أو شغّل شيء أول.')],
      ephemeral: true,
    });
  }

  await interaction.deferReply();

  try {
    const results = await player.lyrics.search({ q: query });
    const lyrics = results?.[0]?.plainLyrics;
    if (!lyrics) {
      return interaction.editReply({ embeds: [errorEmbed('ما لقيت كلمات لهذي الأغنية.')] });
    }

    const trimmed = lyrics.length > 4000 ? `${lyrics.slice(0, 3997)}...` : lyrics;
    const embed = new EmbedBuilder()
      .setColor(COLORS.main)
      .setTitle(`📝 كلمات: ${results[0].trackName ?? query}`.slice(0, 256))
      .setDescription(trimmed);

    return interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('lyrics error:', error);
    return interaction.editReply({ embeds: [errorEmbed('صار خطأ أثناء جلب الكلمات.')] });
  }
}
