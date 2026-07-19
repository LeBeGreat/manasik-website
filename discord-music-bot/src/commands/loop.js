import { SlashCommandBuilder } from 'discord.js';
import { QueueRepeatMode } from 'discord-player';
import { requireQueue } from '../utils/checks.js';
import { successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('loop')
  .setDescription('تغيير وضع التكرار')
  .addStringOption((opt) =>
    opt
      .setName('mode')
      .setDescription('وضع التكرار')
      .setRequired(true)
      .addChoices(
        { name: 'إيقاف', value: 'off' },
        { name: '🔂 تكرار الأغنية الحالية', value: 'track' },
        { name: '🔁 تكرار القائمة كاملة', value: 'queue' },
        { name: '♾️ تشغيل تلقائي (أغاني مشابهة)', value: 'autoplay' },
      ),
  );

const MODES = {
  off: { mode: QueueRepeatMode.OFF, text: 'تم إيقاف التكرار.' },
  track: { mode: QueueRepeatMode.TRACK, text: 'راح أكرر الأغنية الحالية 🔂' },
  queue: { mode: QueueRepeatMode.QUEUE, text: 'راح أكرر القائمة كاملة 🔁' },
  autoplay: { mode: QueueRepeatMode.AUTOPLAY, text: 'التشغيل التلقائي مفعّل — راح أكمل بأغاني مشابهة ♾️' },
};

export async function execute(interaction) {
  const queue = requireQueue(interaction);
  if (!queue) return;

  const choice = MODES[interaction.options.getString('mode', true)];
  queue.setRepeatMode(choice.mode);
  return interaction.reply({ embeds: [successEmbed(choice.text)] });
}
