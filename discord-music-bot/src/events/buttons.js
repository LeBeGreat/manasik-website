import { QueueRepeatMode } from 'discord-player';
import { requireQueue } from '../utils/checks.js';
import { successEmbed, errorEmbed, controlButtons } from '../utils/embeds.js';

export async function handleMusicButton(interaction) {
  const action = interaction.customId.split(':')[1];
  const queue = requireQueue(interaction, { needCurrent: action !== 'stop' });
  if (!queue) return;

  switch (action) {
    case 'pause': {
      const paused = !queue.node.isPaused();
      queue.node.setPaused(paused);
      await interaction.update({ components: [controlButtons(queue)] });
      return;
    }
    case 'skip': {
      const skipped = queue.currentTrack;
      queue.node.skip();
      return interaction.reply({ embeds: [successEmbed(`تم تخطي **${skipped.title}** ⏭️`)] });
    }
    case 'back': {
      if (!queue.history.previousTrack) {
        return interaction.reply({ embeds: [errorEmbed('ما فيه أغنية سابقة.')], ephemeral: true });
      }
      await queue.history.back();
      return interaction.reply({ embeds: [successEmbed('رجعنا للأغنية السابقة ⏮️')] });
    }
    case 'shuffle': {
      if (queue.tracks.size < 2) {
        return interaction.reply({ embeds: [errorEmbed('ما فيه أغاني كافية للخلط.')], ephemeral: true });
      }
      queue.tracks.shuffle();
      return interaction.reply({ embeds: [successEmbed(`تم خلط **${queue.tracks.size}** أغنية 🔀`)] });
    }
    case 'loop': {
      const next =
        queue.repeatMode === QueueRepeatMode.OFF
          ? QueueRepeatMode.TRACK
          : queue.repeatMode === QueueRepeatMode.TRACK
            ? QueueRepeatMode.QUEUE
            : QueueRepeatMode.OFF;
      queue.setRepeatMode(next);
      const labels = { [QueueRepeatMode.OFF]: 'إيقاف', [QueueRepeatMode.TRACK]: 'تكرار الأغنية 🔂', [QueueRepeatMode.QUEUE]: 'تكرار القائمة 🔁' };
      return interaction.reply({ embeds: [successEmbed(`وضع التكرار: **${labels[next]}**`)] });
    }
    case 'stop': {
      queue.delete();
      return interaction.reply({ embeds: [successEmbed('تم إيقاف التشغيل ومسح الطابور 👋')] });
    }
    default:
      return interaction.reply({ embeds: [errorEmbed('زر غير معروف.')], ephemeral: true });
  }
}
