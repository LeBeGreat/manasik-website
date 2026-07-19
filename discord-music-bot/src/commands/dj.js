import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { guildStore } from '../utils/storage.js';
import { successEmbed, infoEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('dj')
  .setDescription('إعدادات رتبة الـ DJ (للأدمن فقط)')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addSubcommand((sub) =>
    sub
      .setName('set')
      .setDescription('تحديد رتبة الـ DJ - بس أصحابها يقدرون يتحكمون بالتشغيل')
      .addRoleOption((opt) => opt.setName('role').setDescription('الرتبة').setRequired(true)),
  )
  .addSubcommand((sub) => sub.setName('clear').setDescription('إلغاء رتبة الـ DJ - الكل يقدر يتحكم'))
  .addSubcommand((sub) => sub.setName('show').setDescription('عرض رتبة الـ DJ الحالية'));

export async function execute(interaction) {
  const sub = interaction.options.getSubcommand();
  const config = guildStore.get(interaction.guildId) ?? {};

  if (sub === 'set') {
    const role = interaction.options.getRole('role', true);
    guildStore.set(interaction.guildId, { ...config, djRoleId: role.id });
    return interaction.reply({
      embeds: [
        successEmbed(
          `تم تعيين <@&${role.id}> رتبة DJ 🎧\nالآن التحكم بالتشغيل (تخطي، إيقاف، فلاتر...) لأصحاب الرتبة والأدمن فقط. عرض القائمة و \`/play\` متاحة للكل.`,
        ),
      ],
    });
  }

  if (sub === 'clear') {
    delete config.djRoleId;
    guildStore.set(interaction.guildId, config);
    return interaction.reply({ embeds: [successEmbed('تم إلغاء رتبة الـ DJ — الكل يقدر يتحكم بالتشغيل.')] });
  }

  return interaction.reply({
    embeds: [
      infoEmbed(
        config.djRoleId ? `رتبة الـ DJ الحالية: <@&${config.djRoleId}>` : 'ما فيه رتبة DJ مضبوطة — الكل يقدر يتحكم.',
      ),
    ],
    ephemeral: true,
  });
}
