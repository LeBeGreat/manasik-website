import { PermissionFlagsBits } from 'discord.js';
import { useQueue } from 'discord-player';
import { errorEmbed } from './embeds.js';
import { guildStore } from './storage.js';

/**
 * هل المستخدم مسموح له يتحكم بالتشغيل؟
 * إذا ما فيه رتبة DJ مضبوطة للسيرفر، الكل مسموح.
 * الأدمن (Manage Server) دائماً مسموح.
 */
export function isDJ(interaction) {
  const djRoleId = guildStore.get(interaction.guildId)?.djRoleId;
  if (!djRoleId) return true;
  if (interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return true;
  return interaction.member.roles.cache.has(djRoleId);
}

/**
 * تحقق مشترك قبل تنفيذ أوامر التحكم بالموسيقى.
 * يرجع الطابور إذا كل شيء سليم، أو null بعد الرد برسالة خطأ.
 */
export function requireQueue(interaction, { needCurrent = true, dj = true } = {}) {
  const memberChannel = interaction.member?.voice?.channel;
  if (!memberChannel) {
    interaction.reply({ embeds: [errorEmbed('لازم تكون داخل روم صوتي أول!')], ephemeral: true });
    return null;
  }

  if (dj && !isDJ(interaction)) {
    const djRoleId = guildStore.get(interaction.guildId)?.djRoleId;
    interaction.reply({
      embeds: [errorEmbed(`التحكم بالتشغيل يحتاج رتبة <@&${djRoleId}> 🎧`)],
      ephemeral: true,
    });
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
