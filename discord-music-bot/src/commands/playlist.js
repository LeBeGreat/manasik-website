import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { useMainPlayer, useQueue } from 'discord-player';
import { playlistStore, PLAYLIST_LIMITS } from '../utils/storage.js';
import { COLORS, errorEmbed, successEmbed } from '../utils/embeds.js';

export const data = new SlashCommandBuilder()
  .setName('playlist')
  .setDescription('قوائم التشغيل المحفوظة الخاصة فيك')
  .addSubcommand((sub) =>
    sub
      .setName('create')
      .setDescription('إنشاء قائمة تشغيل جديدة')
      .addStringOption((opt) => opt.setName('name').setDescription('اسم القائمة').setRequired(true).setMaxLength(50)),
  )
  .addSubcommand((sub) =>
    sub
      .setName('add')
      .setDescription('إضافة أغنية للقائمة (بدون تحديد أغنية = اللي شغالة الآن)')
      .addStringOption((opt) =>
        opt.setName('name').setDescription('اسم القائمة').setRequired(true).setAutocomplete(true),
      )
      .addStringOption((opt) => opt.setName('song').setDescription('اسم الأغنية أو رابطها')),
  )
  .addSubcommand((sub) =>
    sub
      .setName('play')
      .setDescription('تشغيل قائمة محفوظة')
      .addStringOption((opt) =>
        opt.setName('name').setDescription('اسم القائمة').setRequired(true).setAutocomplete(true),
      ),
  )
  .addSubcommand((sub) =>
    sub
      .setName('show')
      .setDescription('عرض محتوى قائمة')
      .addStringOption((opt) =>
        opt.setName('name').setDescription('اسم القائمة').setRequired(true).setAutocomplete(true),
      ),
  )
  .addSubcommand((sub) => sub.setName('list').setDescription('عرض كل قوائمك'))
  .addSubcommand((sub) =>
    sub
      .setName('remove')
      .setDescription('حذف أغنية من قائمة')
      .addStringOption((opt) =>
        opt.setName('name').setDescription('اسم القائمة').setRequired(true).setAutocomplete(true),
      )
      .addIntegerOption((opt) =>
        opt.setName('position').setDescription('رقم الأغنية (شوفه بـ /playlist show)').setRequired(true).setMinValue(1),
      ),
  )
  .addSubcommand((sub) =>
    sub
      .setName('delete')
      .setDescription('حذف قائمة كاملة')
      .addStringOption((opt) =>
        opt.setName('name').setDescription('اسم القائمة').setRequired(true).setAutocomplete(true),
      ),
  );

function getUserPlaylists(userId) {
  return playlistStore.get(userId) ?? {};
}

/** بحث عن القائمة بدون حساسية لحالة الأحرف */
function findPlaylist(playlists, name) {
  const key = Object.keys(playlists).find((k) => k.toLowerCase() === name.toLowerCase());
  return key ? { key, tracks: playlists[key] } : null;
}

export async function autocomplete(interaction) {
  const focused = interaction.options.getFocused().toLowerCase();
  const names = Object.keys(getUserPlaylists(interaction.user.id));
  await interaction.respond(
    names
      .filter((n) => n.toLowerCase().includes(focused))
      .slice(0, 25)
      .map((n) => ({ name: n, value: n })),
  );
}

export async function execute(interaction) {
  const sub = interaction.options.getSubcommand();
  const userId = interaction.user.id;
  const playlists = getUserPlaylists(userId);

  if (sub === 'create') {
    const name = interaction.options.getString('name', true).trim();
    if (findPlaylist(playlists, name)) {
      return interaction.reply({ embeds: [errorEmbed(`عندك قائمة اسمها **${name}** أصلاً.`)], ephemeral: true });
    }
    if (Object.keys(playlists).length >= PLAYLIST_LIMITS.perUser) {
      return interaction.reply({
        embeds: [errorEmbed(`وصلت الحد الأقصى (${PLAYLIST_LIMITS.perUser} قائمة). احذف وحدة قديمة أول.`)],
        ephemeral: true,
      });
    }
    playlists[name] = [];
    playlistStore.set(userId, playlists);
    return interaction.reply({
      embeds: [successEmbed(`تم إنشاء قائمة **${name}** 🎉 أضف لها أغاني بـ \`/playlist add\`.`)],
    });
  }

  if (sub === 'list') {
    const names = Object.keys(playlists);
    const embed = new EmbedBuilder()
      .setColor(COLORS.main)
      .setTitle('💾 قوائم التشغيل الخاصة فيك')
      .setDescription(
        names.length
          ? names.map((n, i) => `**${i + 1}.** ${n} — ${playlists[n].length} أغنية`).join('\n')
          : '*ما عندك قوائم — أنشئ وحدة بـ `/playlist create`*',
      );
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const name = interaction.options.getString('name', true);
  const found = findPlaylist(playlists, name);
  if (!found) {
    return interaction.reply({
      embeds: [errorEmbed(`ما عندك قائمة اسمها **${name}**. أنشئها بـ \`/playlist create\`.`)],
      ephemeral: true,
    });
  }

  switch (sub) {
    case 'add': {
      if (found.tracks.length >= PLAYLIST_LIMITS.tracksPerPlaylist) {
        return interaction.reply({
          embeds: [errorEmbed(`القائمة ممتلئة (الحد ${PLAYLIST_LIMITS.tracksPerPlaylist} أغنية).`)],
          ephemeral: true,
        });
      }

      const song = interaction.options.getString('song');
      let track;

      if (song) {
        await interaction.deferReply();
        const player = useMainPlayer();
        const result = await player.search(song, { requestedBy: interaction.user });
        track = result.tracks[0];
        if (!track) {
          return interaction.editReply({ embeds: [errorEmbed('ما لقيت هذي الأغنية.')] });
        }
      } else {
        track = useQueue(interaction.guildId)?.currentTrack;
        if (!track) {
          return interaction.reply({
            embeds: [errorEmbed('ما فيه أغنية شغالة الآن — حدد أغنية أو شغّل شيء أول.')],
            ephemeral: true,
          });
        }
      }

      found.tracks.push({
        title: track.title,
        url: track.url,
        author: track.author ?? null,
        duration: track.duration ?? null,
      });
      playlistStore.set(userId, playlists);

      const reply = {
        embeds: [successEmbed(`تمت إضافة **${track.title}** لقائمة **${found.key}** (${found.tracks.length} أغنية) 💾`)],
      };
      return interaction.deferred ? interaction.editReply(reply) : interaction.reply(reply);
    }

    case 'play': {
      if (!found.tracks.length) {
        return interaction.reply({ embeds: [errorEmbed(`قائمة **${found.key}** فاضية.`)], ephemeral: true });
      }
      const channel = interaction.member?.voice?.channel;
      if (!channel) {
        return interaction.reply({ embeds: [errorEmbed('لازم تكون داخل روم صوتي أول!')], ephemeral: true });
      }

      await interaction.deferReply();
      const player = useMainPlayer();
      let added = 0;
      let failed = 0;

      for (const saved of found.tracks) {
        try {
          await player.play(channel, saved.url, {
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
          added++;
        } catch (error) {
          console.error(`playlist play failed for ${saved.url}:`, error.message);
          failed++;
        }
      }

      if (!added) {
        return interaction.editReply({ embeds: [errorEmbed('ما قدرت أشغّل ولا أغنية من القائمة 😔')] });
      }
      return interaction.editReply({
        embeds: [
          successEmbed(
            `تم تشغيل قائمة **${found.key}** — أضفت **${added}** أغنية للطابور 🎶` +
              (failed ? `\n⚠️ ${failed} أغنية ما اشتغلت (يمكن انحذفت من المصدر).` : ''),
          ),
        ],
      });
    }

    case 'show': {
      const list = found.tracks
        .slice(0, 25)
        .map((t, i) => `**${i + 1}.** [${t.title}](${t.url}) ${t.duration ? `\`${t.duration}\`` : ''}`)
        .join('\n');
      const embed = new EmbedBuilder()
        .setColor(COLORS.main)
        .setTitle(`💾 قائمة: ${found.key}`)
        .setDescription(list || '*فاضية — أضف لها بـ `/playlist add`*')
        .setFooter({
          text:
            `${found.tracks.length} أغنية` + (found.tracks.length > 25 ? ' • معروض أول 25 فقط' : ''),
        });
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    case 'remove': {
      const position = interaction.options.getInteger('position', true);
      if (position > found.tracks.length) {
        return interaction.reply({ embeds: [errorEmbed(`ما فيه أغنية برقم **${position}**.`)], ephemeral: true });
      }
      const [removed] = found.tracks.splice(position - 1, 1);
      playlistStore.set(userId, playlists);
      return interaction.reply({
        embeds: [successEmbed(`تم حذف **${removed.title}** من قائمة **${found.key}** 🗑️`)],
      });
    }

    case 'delete': {
      delete playlists[found.key];
      playlistStore.set(userId, playlists);
      return interaction.reply({ embeds: [successEmbed(`تم حذف قائمة **${found.key}** نهائياً.`)] });
    }
  }
}
