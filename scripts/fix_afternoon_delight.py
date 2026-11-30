#!/usr/bin/env python3
"""Fix Afternoon Delight mission page - add 2008 safe code."""
import re

f = 'public/missions/afternoon-delight.html'
c = open(f, encoding='utf-8').read()

# 1. Fix the office loot walkthrough step
old_step = "Locate the manager\u2019s office and grab the target cash and valuables as quickly as possible."
new_step = "Locate the manager\u2019s office. The back-room safe uses code <button type=\"button\" class=\"pg-code-badge\" data-copy=\"2008\" title=\"Copy safe code 2008\">2008</button> \u2014 enter it at the keypad to open the safe, then grab all cash and valuables as quickly as possible."

if old_step in c:
    c = c.replace(old_step, new_step, 1)
    print("FIXED: office loot walkthrough step")
else:
    # Fallback: ASCII apostrophe
    old_step2 = "Locate the manager's office and grab the target cash and valuables as quickly as possible."
    if old_step2 in c:
        c = c.replace(old_step2, new_step.replace('\u2019', "'"), 1)
        print("FIXED: office loot walkthrough step (ASCII apostrophe)")
    else:
        idx = c.find("Secure the Office Loot")
        print(f"NOT FOUND, context: {repr(c[idx:idx+200])}")

# 2. Fix meta descriptions (all instances: name, og, twitter, json-ld)
old_desc = "infiltrate Delights Cabaret, loot the back office, and outrun the Port Gellhorn police response."
new_desc = "infiltrate Delights Cabaret, crack the manager safe (code 2008), loot the back office, and outrun the Port Gellhorn police response."
n = c.count(old_desc)
c = c.replace(old_desc, new_desc)
print(f"FIXED: description updated x{n}")

# 3. Add safe-code FAQ entry
faq_entry = (
    '<div class="pg-faq-item">'
    '<h3>What is the safe code in Afternoon Delight?</h3>'
    '<p>The manager\'s office safe at Delights Cabaret uses code '
    '<button type="button" class="pg-code-badge" data-copy="2008" title="Copy 2008">2008</button>. '
    'Enter it at the keypad inside the back office to open the safe and collect the cash. '
    'See the <a href="/guides/gta-6-safe-codes">Complete Safe Codes Database</a> for all confirmed '
    'GTA\u00a06 safe codes.</p>'
    '</div>'
)

# Insert before the cross-links section
crosslink_marker = '<li><a href="/gta-6-money-guide/'
idx_cl = c.find(crosslink_marker)
if idx_cl > 0:
    snippet = c[:idx_cl]
    last_div_end = snippet.rfind('</div>')
    if last_div_end > 0:
        insert_pos = last_div_end + 6
        c = c[:insert_pos] + '\n' + faq_entry + '\n' + c[insert_pos:]
        print("FIXED: added safe code FAQ entry")
    else:
        print("WARNING: could not find </div> before crosslinks")
else:
    print(f"WARNING: crosslink marker not found")

open(f, 'w', encoding='utf-8').write(c)
print("\nVerification:")
c2 = open(f, encoding='utf-8').read()
print(f"  2008 in content: {'2008' in c2}")
print(f"  safe code FAQ: {'What is the safe code in Afternoon Delight' in c2}")
print(f"  meta desc updated: {'code 2008' in c2}")
print(f"  pg-code-badge in body: {'pg-code-badge' in c2}")
