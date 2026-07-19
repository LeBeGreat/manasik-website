import { useQueue } from 'discord-player';
import { errorEmbed } from './embeds.js';

/**
 * تحقق مشترك قبل تنفيذ أوامر التحكم بالموسيقى.
 * يرجع الطابور إذا كل شيء سليم، أو null بعد الرد برسالة خطأ.
 */
export function requireQueue(interaction, { needCurrent = true } = {}) {
  const memberChannel = interaction.member?.voice?.channel;
  if (!memberChannel) {
    interaction.reply({ embeds: [errorEmbed('لازم تكون داخل روم صوتي أول!')], ephemeral: true });
    return null;
  }

  const queue = useQueue(interaction.guildId);
  if (!queue || (needCurrent && !queue.currentTrack)) {
    interaction.reply({ embeds: [errorEmbed('ما فيه شيء يشتغل حالياً.')], ephemeral: true });
    return null;
  }

  const botChannel = queue.channel;
  if (botChannel && memberChannel.id !== botChannel.id) {
    interaction.reply({
      embeds: [errorEmbed(`لازم تكون معي بنفس الروم الصوتي: **${botChannel.name}**`)],
      ephemeral: true,
    });
    return null;
  }

  return queue;
}
