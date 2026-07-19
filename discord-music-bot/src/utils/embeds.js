import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { QueueRepeatMode } from 'discord-player';

export const COLORS = {
  main: 0x9b59b6,
  success: 0x2ecc71,
  error: 0xe74c3c,
  info: 0x3498db,
};

export function successEmbed(text) {
  return new EmbedBuilder().setColor(COLORS.success).setDescription(`✅ ${text}`);
}

export function errorEmbed(text) {
  return new EmbedBuilder().setColor(COLORS.error).setDescription(`❌ ${text}`);
}

export function infoEmbed(text) {
  return new EmbedBuilder().setColor(COLORS.info).setDescription(`ℹ️ ${text}`);
}

const REPEAT_LABELS = {
  [QueueRepeatMode.OFF]: 'إيقاف',
  [QueueRepeatMode.TRACK]: '🔂 تكرار الأغنية',
  [QueueRepeatMode.QUEUE]: '🔁 تكرار القائمة',
  [QueueRepeatMode.AUTOPLAY]: '♾️ تشغيل تلقائي',
};

export function nowPlayingEmbed(queue, track) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.main)
    .setAuthor({ name: '🎶 يتم التشغيل الآن' })
    .setTitle(track.title)
    .setURL(track.url)
    .setThumbnail(track.thumbnail || null)
    .addFields(
      { name: '🎤 الفنان', value: track.author || 'غير معروف', inline: true },
      { name: '⏱️ المدة', value: track.duration || 'مباشر', inline: true },
      { name: '🙋 طلبها', value: `${track.requestedBy ?? 'غير معروف'}`, inline: true },
    )
    .setFooter({
      text: `🔊 الصوت: ${queue.node.volume}% • 📃 في القائمة: ${queue.tracks.size} • التكرار: ${REPEAT_LABELS[queue.repeatMode] ?? 'إيقاف'}`,
    })
    .setTimestamp();
  return embed;
}

export function controlButtons(queue) {
  const paused = queue?.node?.isPaused() ?? false;
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('music:back').setEmoji('⏮️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('music:pause')
      .setEmoji(paused ? '▶️' : '⏸️')
      .setStyle(paused ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('music:skip').setEmoji('⏭️').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('music:shuffle').setEmoji('🔀').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('music:stop').setEmoji('⏹️').setStyle(ButtonStyle.Danger),
  );
}
