import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/embeds.js';

export const data = new SlashCommandBuilder().setName('help').setDescription('عرض قائمة الأوامر');

export async function execute(interaction) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.main)
    .setTitle('🎵 أوامر البوت')
    .setDescription(
      [
        '**التشغيل**',
        '`/play` — تشغيل أغنية أو قائمة (يوتيوب، ساوند كلاود، سبوتيفاي...)',
        '`/pause` `/resume` — إيقاف مؤقت / إكمال',
        '`/skip` `/back` — التالي / السابق',
        '`/seek` — الانتقال لدقيقة معينة',
        '`/stop` — إيقاف كامل والخروج',
        '',
        '**القائمة**',
        '`/queue` — عرض قائمة الانتظار',
        '`/nowplaying` — الأغنية الحالية مع أزرار تحكم',
        '`/shuffle` — خلط القائمة',
        '`/loop` — تكرار (أغنية / قائمة / تشغيل تلقائي)',
        '`/jump` `/remove` `/clear` — قفز / حذف / مسح',
        '',
        '**قوائمك المحفوظة**',
        '`/playlist create` — إنشاء قائمة خاصة فيك',
        '`/playlist add` — حفظ أغنية (بدون تحديد = اللي شغالة الآن)',
        '`/playlist play` — تشغيل قائمة محفوظة',
        '`/playlist list` `/playlist show` `/playlist remove` `/playlist delete`',
        '',
        '**إضافات**',
        '`/volume` — مستوى الصوت',
        '`/filter` — فلاتر صوتية (Bassboost, Nightcore, 8D...)',
        '`/lyrics` — كلمات الأغنية',
        '`/dj` — تحديد رتبة DJ للتحكم (للأدمن)',
      ].join('\n'),
    )
    .setFooter({ text: 'استمتع! 🎶' });

  return interaction.reply({ embeds: [embed], ephemeral: true });
}
