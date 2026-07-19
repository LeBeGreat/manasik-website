import { SlashCommandBuilder } from 'discord.js';
import { useMainPlayer } from 'discord-player';
import { errorEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('play')
  .setDescription('تشغيل أغنية أو قائمة تشغيل (يوتيوب، ساوند كلاود، سبوتيفاي...)')
  .addStringOption((opt) =>
    opt
      .setName('song')
      .setDescription('اسم الأغنية أو رابطها')
      .setRequired(true)
      .setAutocomplete(true),
  );

export async function autocomplete(interaction) {
  const player = useMainPlayer();
  const query = interaction.options.getFocused();
  if (!query || query.length < 2) return interaction.respond([]);

  try {
    const result = await player.search(query, { requestedBy: interaction.user });
    const choices = result.tracks.slice(0, 10).map((t) => ({
      name: `${t.title} — ${t.author}`.slice(0, 100),
      value: t.url.slice(0, 100),
    }));
    await interaction.respond(choices);
  } catch {
    await interaction.respond([]);
  }
}

export async function execute(interaction) {
  const player = useMainPlayer();
  const channel = interaction.member?.voice?.channel;

  if (!channel) {
    return interaction.reply({ embeds: [errorEmbed('لازم تكون داخل روم صوتي أول!')], ephemeral: true });
  }

  const query = interaction.options.getString('song', true);
  await interaction.deferReply();

  try {
    const { track, searchResult } = await player.play(channel, query, {
      requestedBy: interaction.user,
      nodeOptions: {
        metadata: { channel: interaction.channel },
        volume: 60,
        leaveOnEmpty: true,
        leaveOnEmptyCooldown: 60_000,
        leaveOnEnd: true,
        leaveOnEndCooldown: 120_000,
        selfDeaf: true,
      },
    });

    if (searchResult.hasPlaylist()) {
      const playlist = searchResult.playlist;
      return interaction.editReply({
        embeds: [successEmbed(`تمت إضافة قائمة **[${playlist.title}](${playlist.url})** (${playlist.tracks.length} أغنية) للطابور.`)],
      });
    }

    return interaction.editReply({
      embeds: [successEmbed(`تمت إضافة **[${track.title}](${track.url})** للطابور.`)],
    });
  } catch (error) {
    console.error('play error:', error);
    return interaction.editReply({
      embeds: [errorEmbed('ما قدرت ألقى نتيجة أو صار خطأ بالتشغيل. جرب رابط أو اسم ثاني.')],
    });
  }
}
