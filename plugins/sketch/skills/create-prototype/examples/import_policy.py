"""CSV の受付方針を比較する試作品。標準入力を読み、判定結果だけを表示する。"""

import argparse
import csv
import sys


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("policy", choices=["all", "valid"], help="全件一括 / 正常行のみ")
    args = parser.parse_args()

    reader = csv.DictReader(sys.stdin)
    if reader.fieldnames != ["name"]:
        parser.error("見出しが name の1列の CSV を入力してください。")

    accepted = []
    errors = []
    for row in reader:
        name = row["name"].strip()
        if None in row or not name:
            errors.append(reader.line_num)
        else:
            accepted.append(name)

    if errors and args.policy == "all":
        accepted.clear()
    print("受付対象（保存は模擬）", accepted)
    print("修正する行", errors)


if __name__ == "__main__":
    main()
