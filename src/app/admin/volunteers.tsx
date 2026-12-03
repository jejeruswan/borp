// Volunteers — BORP's side, not in Figma yet. Search by name or email, BORP's own volunteers or everyone who
// surveys, then the order as a pull-down word like the Trails tab's sort (`⇅ Recent activity ⌄`): whoever sent
// a survey most recently first, so the people really doing it rise to the top, or by name. Volunteer requests
// come first (not searched or sorted: there are only ever a few); open one to decide. Tap anyone for their
// page: their surveys, their trails, and the BORP volunteer switch.
import { type ComponentRef, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { SubScreen } from "@/components/account/parts";
import {
  PersonRow,
  useActivity,
  useActivityLine,
} from "@/components/admin/parts";
import { CaretDown } from "@/components/icons";
import { Section } from "@/components/list";
import { formatWhen } from "@/components/survey/summary";
import { Icon } from "@/components/trails/icons";
import { type Anchor, PullDownMenu } from "@/components/trails/pull-down-menu";
import { Segmented } from "@/components/trails/segmented";
import { SearchBar } from "@/components/ui";
import type { Person } from "@/data/people";
import { useBorp } from "@/state/borp";
import { colors, type } from "@/theme";

type Who = "borp" | "all";
const WHO: { key: Who; label: string }[] = [
  { key: "borp", label: "BORP volunteers" },
  { key: "all", label: "Everyone" },
];

type Sort = "recent" | "name";
const SORT_LABEL: Record<Sort, string> = {
  recent: "Recent activity",
  name: "Name",
};
const SORTS = (Object.keys(SORT_LABEL) as Sort[]).map((key) => ({
  key,
  label: SORT_LABEL[key],
}));

const open = (p: Person) =>
  router.push({ pathname: "/admin/volunteer/[id]", params: { id: p.email } });

export default function VolunteersScreen() {
  const { people, admins } = useBorp();
  const activity = useActivity();
  const line = useActivityLine();
  const [who, setWho] = useState<Who>("borp");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const [menu, setMenu] = useState<Anchor | null>(null);
  const sortRef = useRef<ComponentRef<typeof Pressable>>(null);

  const q = query.trim().toLowerCase();
  const requests = people.filter((p) => p.request);
  const list = people
    .filter((p) => !admins.some((a) => a.email === p.email) && !p.request)
    .filter((p) => who === "all" || p.affiliation === "borp")
    .filter((p) => !q || `${p.name} ${p.email}`.toLowerCase().includes(q))
    .sort(
      sort === "name"
        ? (a, b) => a.name.localeCompare(b.name)
        : (a, b) =>
            activity(b).lastSent - activity(a).lastSent ||
            b.activeAt - a.activeAt,
    );

  return (
    // The pull-down sits over the whole screen, outside the scrolling page
    <View style={styles.screen}>
      <SubScreen title="Volunteers">
        {requests.length && !q ? (
          <Section title="Volunteer requests" variant="heading" gap={0}>
            {requests.map((p, i) => (
              <PersonRow
                key={p.email}
                person={p}
                divider={i > 0}
                detail={
                  p.request?.note
                    ? `“${p.request.note}”`
                    : `Asked ${formatWhen(p.request!.at)}`
                }
                onPress={() => open(p)}
              />
            ))}
          </Section>
        ) : null}

        <View style={styles.controls}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search people"
            accessibilityLabel="Search people by name or email"
          />
          <Segmented
            options={WHO}
            value={who}
            onChange={setWho}
            accessibilityLabel="Whose activity to show"
          />
          <Pressable
            ref={sortRef}
            onPress={() =>
              sortRef.current?.measureInWindow((x, y, width, height) =>
                setMenu({ x, y, width, height }),
              )
            }
            hitSlop={{ top: 6, bottom: 6 }}
            accessibilityRole="button"
            accessibilityLabel={`Sorted by ${SORT_LABEL[sort]}. Change sort`}
            style={({ pressed }) => [
              styles.sort,
              (pressed || menu) && styles.sortPressed,
            ]}
          >
            <Icon name="sort" size={16} color={colors.ink} strokeWidth={1.8} />
            <Text style={styles.sortText}>{SORT_LABEL[sort]}</Text>
            <CaretDown color={colors.tertiary} strokeWidth={1.6} size={14} />
          </Pressable>
          <View>
            {list.map((p, i) => (
              <PersonRow
                key={p.email}
                person={p}
                divider={i > 0}
                detail={line(p, who === "all")}
                onPress={() => open(p)}
              />
            ))}
            {!list.length ? (
              <Text style={styles.none}>
                {q ? "No one matches" : "No one yet"}
              </Text>
            ) : null}
          </View>
        </View>
      </SubScreen>
      {menu ? (
        <PullDownMenu
          anchor={menu}
          options={SORTS}
          value={sort}
          onChange={setSort}
          onClose={() => setMenu(null)}
          accessibilityLabel="Sort people"
        />
      ) : null}
    </View>
  );
}

const PILL_PAD = 10;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  controls: { gap: 12 },
  // The Trails tab's sort: a plain word, the pressed capsule's padding pulled back so the glyph lines up
  sort: {
    alignSelf: "flex-start",
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: PILL_PAD,
    marginLeft: -PILL_PAD,
    marginBottom: -12,
    borderRadius: 18,
  },
  sortPressed: { backgroundColor: colors.fill },
  sortText: { fontSize: 15, fontWeight: "500", color: colors.ink },
  none: { ...type.rowDetail, paddingVertical: 16 },
});
