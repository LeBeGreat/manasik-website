import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { requireQueue } from '../utils/checks.js';
import { COLORS, errorEmbed } from '../utils/embeds.js';

const PAGE_SIZE = 10;

export const data = new SlashCommandBuilder()
  .setName('queue')
  .setDescription('عرض قائمة الانتظار')
  .addIntegerOption((opt) => opt.setName('page').setDescription('رقم الصفحة').setMinValue(1));

export async function execute(interaction) {
  const queue = requireQueue(interaction, { dj: false });
  if (!queue) return;

  const tracks = queue.tracks.toArray();
  const totalPages = Math.max(1, Math.ceil(tracks.length / PAGE_SIZE));
  const page = Math.min(interaction.options.getInteger('page') ?? 1, totalPages);

  const current = queue.currentTrack;
  const start = (page - 1) * PAGE_SIZE;
  const list = tracks
    .slice(start, start + PAGE_SIZE)
    .map((t, i) => `**${start + i + 1}.** [${t.title}](${t.url}) \`${t.duration}\` — ${t.requestedBy ?? ''}`)
    .join('\n');

  if (!current) {
    return interaction.reply({ embeds: [errorEmbed('الطابور فاضي.')], ephemeral: true });
  }

  const embed = new EmbedBuilder()
    .setColor(COLORS.main)
    .setTitle('📃 قائمة الانتظار')
    .setDescription(
      `**يشتغل الآن:**\n▶️ [${current.title}](${current.url}) \`${current.duration}\`\n\n` +
        (list || '*ما فيه أغاني بعدها — أضف بـ `/play`*'),
    )
    .setFooter({ text: `صفحة ${page}/${totalPages} • إجمالي: ${tracks.length} أغنية` });

  return interaction.reply({ embeds: [embed] });
}
