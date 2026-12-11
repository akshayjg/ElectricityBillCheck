import re, sys
def resolve(path, choices, custom=None):
    s = open(path, encoding="utf-8").read()
    pat = re.compile(r"<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> feat/detective\n", re.S)
    hunks = pat.findall(s)
    assert len(hunks) == len(choices), (path, len(hunks), len(choices))
    it = iter(range(len(choices)))
    def rep(m):
        i = next(it); ours, theirs = m.group(1), m.group(2); c = choices[i]
        return {"ours": ours, "theirs": theirs, "both": ours + theirs}.get(c, custom[i] if custom else None)
    s = pat.sub(rep, s)
    open(path, "w", encoding="utf-8").write(s)
resolve("src/i18n/en.ts", ["both"]); resolve("src/i18n/ml.ts", ["both"])
resolve("test/ui-home.test.ts", ["theirs", "theirs", "both"])
resolve("test/ui-setup.test.ts", ["theirs", "theirs", "ours", "both"])
resolve("src/ui/home.ts", ["ours"])
resolve("src/ui/setup.ts", ["custom", "theirs", "ours", "ours", "theirs", "ours"],
        custom={0: 'import { boardFor, type Setup } from "../boards";\nimport { STATES } from "../content/states";\nimport { daysBetween, today } from "../engine/dates";\n'})
p="src/ui/home.ts"; s=open(p,encoding="utf-8").read()
s=s.replace('  if (b.lines && p.unitsSoFar > limit) card.append(','  if (limit !== undefined && p.unitsSoFar > limit) card.append(')
s=s.replace('''    const biggest = [...store.appliances].sort((x, y) => y.watts - x.watts)[0];
    const ac = APPLIANCE_DEFAULTS.find((a) => a.id === "ac15")!;
    const name = biggest?.name ?? ac.name[ctx.lang];
    const watts = biggest?.watts ?? ac.watts;
    if (est && b.estimate) {''','''    if (est && b.estimate) {''')
s=s.replace('''    card.append(
      h("p", { class: "big-number" }, t("home.budget", { n: line.budgetPerDay })),
      h("p", {}, t("home.hours", { h: Math.round(hoursLess(line.savePerDay, watts) * 10) / 10, name })),
    );''','''    card.append(h("p", { class: "big-number" }, t("home.budget", { n: line.budgetPerDay })));
    const pick = hoursAppliance(ctx, line.savePerDay);
    if (pick) card.append(h("p", {}, t("home.hours", { h: Math.round(hoursLess(line.savePerDay, pick.watts) * 10) / 10, name: pick.name })));''')
open(p,"w",encoding="utf-8").write(s)
