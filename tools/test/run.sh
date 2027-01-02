#!/bin/sh
# Every check this repo can make, in the order that fails fastest.
# Run before every upload:   sh tools/test/run.sh
cd "$(dirname "$0")/../.." || exit 1
fail=0

echo "== 1. the apps build, and nothing changed that should not have =="
python3 tools/build_core.py --check || fail=1

echo ""
echo "== 2. the files parse =="
node --check team/app.js || fail=1
for a in challan collect visit service; do
  [ -f "$a/index.html" ] || continue
  python3 - "$a" <<'PY' || fail=1
import re, io, sys, subprocess
a = sys.argv[1]
h = io.open(a + "/index.html", encoding="utf-8").read()
b = re.findall(r'<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)</script>', h)
io.open("/tmp/_chk_" + a + ".js", "w", encoding="utf-8").write("\n;\n".join(b))
sys.exit(subprocess.call(["node", "--check", "/tmp/_chk_" + a + ".js"]))
PY
  echo "   $a parses"
done

echo ""
echo "== 3. the apps agree about money =="
node tools/test/t_money_agrees.js || fail=1
node tools/test/t_nav_order.js || fail=1
node tools/test/t_proforma.js || fail=1
node tools/test/t_ret_log1195.js || fail=1
node tools/test/t_eight1200.js || fail=1
node tools/test/t_partner_change1203.js || fail=1
node tools/test/t_client_safe1204.js || fail=1
node tools/test/t_health1206.js || fail=1
node tools/test/t_hard1218.js || fail=1
node tools/test/t_hard1221.js || fail=1
node tools/test/t_oldrate1222.js || fail=1
node tools/test/t_pic1223.js || fail=1
node tools/test/t_quotezero1224.js || fail=1
node tools/test/t_pricerev1226.js || fail=1
node tools/test/t_onecode1228.js || fail=1
node tools/test/t_prodpic1230.js || fail=1
node tools/test/t_steady1231.js || fail=1
node tools/test/t_logopic1234.js || fail=1
node tools/test/t_vehtype1236.js || fail=1
node tools/test/t_order1237.js || fail=1
node tools/test/t_hisabexec1238.js || fail=1
node tools/test/t_dpatedit1239.js || fail=1
node tools/test/t_tallyfeed1240.js || fail=1
node tools/test/t_billyear1241.js || fail=1
node tools/test/t_noupload1242.js || fail=1
node tools/test/t_tallyapprove1243.js || fail=1
node tools/test/t_rcvauto1244.js || fail=1
node tools/test/t_tallyhisab1245.js || fail=1
node tools/test/t_tallytwice1246.js || fail=1
node tools/test/t_tallywarn1247.js || fail=1
node tools/test/t_quotemove1248.js || fail=1
node tools/test/t_brandst1249.js || fail=1
node tools/test/t_crosscall1250.js || fail=1
node tools/test/t_old_first1207.js || fail=1
node tools/test/t_stockorder.js || fail=1
node tools/test/t_quote_sent.js || fail=1
node tools/test/t_driver_payouts.js || fail=1
node tools/test/t_wa_remind_all.js || fail=1
node tools/test/t_visit_quote3.js || fail=1
node tools/test/t_visit_month.js || fail=1
node tools/test/t_mobile_first.js || fail=1
node tools/test/t_crm_mob_first.js || fail=1
node tools/test/t_dead_grouped.js || fail=1
node tools/test/t_bill_ask_stream.js || fail=1
node tools/test/t_disc_family_save.js || fail=1
node tools/test/t_disc_independent.js || fail=1
node tools/test/t_quote_xlsx_brands.js || fail=1
node tools/test/t_cmp_book.js || fail=1
node tools/test/t_partner_ob.js || fail=1
node tools/test/t_club_paper_join.js || fail=1
node tools/test/t_club_card_saathi_hi.js || fail=1
node tools/test/t_xp_speed.js || fail=1
node tools/test/t_visit_128.js || fail=1
node tools/test/t_stk_simple.js || fail=1
node tools/test/t_salt_svc.js || fail=1
node tools/test/t_pass_steps.js || fail=1
node tools/test/t_bx_auto.js || fail=1
node tools/test/t_master_tag.js || fail=1
node tools/test/t_bill_ask.js || fail=1
node tools/test/t_billremark1259.js || fail=1
node tools/test/t_bill_vehicle.js || fail=1
node tools/test/t_bill_pick.js || fail=1
node tools/test/t_salary_history.js || fail=1
node tools/test/t_cancel_driverpay.js || fail=1
node tools/test/t_tk_server.js || fail=1
node tools/test/t_tool_search.js || fail=1
node tools/test/t_chal_tools.js || fail=1
node tools/test/t_tool_family.js || fail=1
node tools/test/t_tooltrack.js || fail=1
node tools/test/t_tools_held_mps.js || fail=1
node tools/test/t_tool_extras.js || fail=1
node tools/test/t_tooltrack2.js || fail=1
node tools/test/t_tooltrack24.js || fail=1
node tools/test/t_rcf1130.js || fail=1
node tools/test/t_rcv1131.js || fail=1
node tools/test/t_rcv1132.js || fail=1
node tools/test/t_pay_on_account.js || fail=1
node tools/test/t_widget_feed.js || fail=1
node tools/test/t_one_doc.js || fail=1
node tools/test/t_item_fix.js || fail=1
node tools/test/t_incl_line.js || fail=1
node tools/test/t_gst_shown.js || fail=1
node tools/test/t_gst_from_ret.js || fail=1
node tools/test/t_keep_partner.js || fail=1
node tools/test/t_pay_narr.js || fail=1
node tools/test/t_payer_bills.js || fail=1
node tools/test/t_no_mrp.js || fail=1
node tools/test/t_share_notitle.js || fail=1
node tools/test/t_minus_check.js || fail=1
node tools/test/t_stk_alert.js || fail=1
node tools/test/t_hsb_slab_days.js || fail=1
node tools/test/t_drv_vehicle.js || fail=1
node tools/test/t_svc_418.js || fail=1
node tools/test/t_svc_419.js || fail=1
node tools/test/t_svc_424.js || fail=1
node tools/test/t_partner_twins.js || fail=1
node tools/test/t_spec_feats.js || fail=1
node tools/test/t_plan_568.js || fail=1
node tools/test/t_att_gps.js || fail=1
node tools/test/t_inc_limit.js || fail=1
node tools/test/t_sep_flat.js || fail=1
node tools/test/t_partner_review.js || fail=1
node tools/test/t_exec_plan.js || fail=1
node tools/test/t_stkdot.js || fail=1
node tools/test/t_site_family.js || fail=1
node tools/test/t_site_override.js || fail=1
node tools/test/t_bath_rooms.js || fail=1
node tools/test/t_extra_disc.js || fail=1
node tools/test/t_rates_before_card.js || fail=1
node tools/test/t_collect_disc.js || fail=1
node tools/test/t_club_v3.js || fail=1
node tools/test/t_receipt_account.js || fail=1
node tools/test/t_alias_once.js || fail=1
node tools/test/t_items_supplied.js || fail=1
node tools/test/t_challan_catalog.js || fail=1
node tools/test/t_challan_brand_disc.js || fail=1
node tools/test/t_off_preset.js || fail=1
node tools/test/t_search_all.js || fail=1
node tools/test/t_nav_more.js || fail=1
node tools/test/t_review_qr.js || fail=1
node tools/test/t_today_one.js || fail=1
node tools/test/t_sync_watch.js || fail=1
node tools/test/t_core_vars.js || fail=1
node tools/test/t_code_tag_joined.js || fail=1
node tools/test/t_cancel_joined.js || fail=1
node tools/test/t_attendance_all.js || fail=1
node tools/test/t_saathi_sites.js || fail=1
node tools/test/t_partner_picker.js || fail=1
node tools/test/t_ptn_passon.js || fail=1
node tools/test/t_att_system.js || fail=1
node tools/test/t_brand_followup.js || fail=1
node tools/test/t_bx_server.js || fail=1
node tools/test/t_auth_dead.js || fail=1
node tools/test/t_chpic.js || fail=1
node tools/test/t_ppk_suggest.js || fail=1
node tools/test/t_partner_dup_map.js || fail=1
node tools/test/t_ppk_twins.js || fail=1
node tools/test/t_qz_client_search.js || fail=1
node tools/test/t_old_gap.js || fail=1
node tools/test/t_basic_all.js || fail=1
node tools/test/t_rate_lines.js || fail=1
node tools/test/t_ewfind.js || fail=1
node tools/test/t_xp_plan_doc.js || fail=1
node tools/test/t_svc_pro.js || fail=1
node tools/test/t_stage8.js || fail=1
node tools/test/t_net_only.js || fail=1
node tools/test/t_bx_quote.js || fail=1
node tools/test/t_bxpdf.js || fail=1
node tools/test/t_review.js || fail=1
node tools/test/t_site_loc.js || fail=1
node tools/test/t_adv_plan.js || fail=1
node tools/test/t_plan_one.js || fail=1
node tools/test/t_quarter_each.js || fail=1
node tools/test/t_complaint_machines.js || fail=1
node tools/test/t_comm_wait.js || fail=1
node tools/test/t_svc_410.js || fail=1
node tools/test/t_cmp_loc.js || fail=1
node tools/test/t_ewtools.js || fail=1
node tools/test/t_drv_accounts.js || fail=1
node tools/test/t_stkbill1233.js || fail=1
node tools/test/t_docparts1233.js || fail=1
node tools/test/t_payslab1121.js || fail=1
node tools/test/t_three1252.js || fail=1
node tools/test/t_std1253.js || fail=1
node tools/test/t_paysafe1254.js || fail=1
node tools/test/t_compact1255.js || fail=1
node tools/test/t_quoted1256.js || fail=1
node tools/test/t_presetfin1258.js || fail=1

echo ""
if [ "$fail" = "0" ]; then echo "ALL CLEAR — safe to build and upload"; else echo "SOMETHING FAILED — do not upload"; fi
exit $fail
