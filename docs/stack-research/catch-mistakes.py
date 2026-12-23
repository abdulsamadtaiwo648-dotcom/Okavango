# The same small piece of code in four languages, then the same nine mistakes, one at a time.
# Each clean version must pass its checker first. A mistake counts as caught only if the checker then fails.
# Setup and results: README.md in this folder. Run: python catch-mistakes.py <tools folder>
import json
import os
import pathlib
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

TS = '''type Status = 'clear' | 'review' | 'block'
interface CheckResult { reference: string; status: Status }
interface Customer { webhook: string }
const customers = new Map<string, Customer>()
function findCustomer(reference: string): Customer | undefined { return customers.get(reference) }
function describe(status: Status): string {
  switch (status) {
    case 'clear': return 'passed'
    case 'review': return 'needs a person'
    case 'block': return 'failed'
  }
}
function parseAnswer(text: string): CheckResult {
  const raw: unknown = JSON.parse(text)
  if (typeof raw !== 'object' || raw === null || !('reference' in raw) || !('status' in raw)) throw new Error('bad answer')
  const { reference, status } = raw
  if (typeof reference !== 'string') throw new Error('bad answer')
  if (status !== 'clear' && status !== 'review' && status !== 'block') throw new Error('bad answer')
  return { reference, status }
}
async function deliver(url: string, result: CheckResult): Promise<void> {
  const answer = await fetch(url, { method: 'POST', body: JSON.stringify(result) })
  if (!answer.ok) throw new Error('not delivered')
}
function submit(idNumber: string, reference: string): string { return reference + ':' + String(idNumber.length) }
export async function run(text: string): Promise<string> {
  const result = parseAnswer(text)
  const customer = findCustomer(result.reference)
  if (customer === undefined) throw new Error('unknown customer')
  await deliver(customer.webhook, result)
  const idNumber = '0000000000000'
  const failed: CheckResult = { reference: result.reference, status: 'block' }
  return describe(result.status) + submit(idNumber, result.reference) + failed.status
}
'''
PY = '''import json
from dataclasses import dataclass
from typing import Literal
import httpx

Status = Literal["clear", "review", "block"]

@dataclass
class CheckResult:
    reference: str
    status: Status

@dataclass
class Customer:
    webhook: str

customers: dict[str, Customer] = {}

def find_customer(reference: str) -> Customer | None:
    return customers.get(reference)

def describe(status: Status) -> str:
    match status:
        case "clear":
            return "passed"
        case "review":
            return "needs a person"
        case "block":
            return "failed"

def parse_answer(text: str) -> CheckResult:
    raw: object = json.loads(text)
    if not isinstance(raw, dict):
        raise ValueError("bad answer")
    reference: object = raw.get("reference")
    status: object = raw.get("status")
    if not isinstance(reference, str):
        raise ValueError("bad answer")
    if status == "clear" or status == "review" or status == "block":
        checked: Status = "clear" if status == "clear" else "review" if status == "review" else "block"
        return CheckResult(reference=reference, status=checked)
    raise ValueError("bad answer")

async def deliver(url: str, result: CheckResult) -> None:
    async with httpx.AsyncClient() as client:
        answer = await client.post(url, json={"reference": result.reference, "status": result.status})
        answer.raise_for_status()

def submit(id_number: str, reference: str) -> str:
    return reference + ":" + str(len(id_number))

async def run(text: str) -> str:
    result = parse_answer(text)
    customer = find_customer(result.reference)
    if customer is None:
        raise ValueError("unknown customer")
    await deliver(customer.webhook, result)
    id_number = "0000000000000"
    failed = CheckResult(reference=result.reference, status="block")
    return describe(result.status) + submit(id_number, result.reference) + failed.status
'''
GO = '''package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
)

type Status string

const (
	Clear  Status = "clear"
	Review Status = "review"
	Block  Status = "block"
)

type CheckResult struct {
	Reference string `json:"reference"`
	Status    Status `json:"status"`
}

type Customer struct{ Webhook string }

var customers = map[string]*Customer{}

func findCustomer(reference string) *Customer { return customers[reference] }

func describe(status Status) string {
	switch status {
	case Clear:
		return "passed"
	case Review:
		return "needs a person"
	case Block:
		return "failed"
	}
	return "unknown"
}

func parseAnswer(text string) (CheckResult, error) {
	var result CheckResult
	if err := json.Unmarshal([]byte(text), &result); err != nil {
		return result, err
	}
	if result.Reference == "" || (result.Status != Clear && result.Status != Review && result.Status != Block) {
		return result, errors.New("bad answer")
	}
	return result, nil
}

func deliver(url string, result CheckResult) error {
	body, err := json.Marshal(result)
	if err != nil {
		return err
	}
	answer, err := http.Post(url, "application/json", bytes.NewReader(body))
	if err != nil {
		return err
	}
	defer func() { _ = answer.Body.Close() }()
	if answer.StatusCode != http.StatusOK {
		return errors.New("not delivered")
	}
	return nil
}

func submit(idNumber string, reference string) string {
	return fmt.Sprintf("%s:%d", reference, len(idNumber))
}

func run(text string) (string, error) {
	result, err := parseAnswer(text)
	if err != nil {
		return "", err
	}
	customer := findCustomer(result.Reference)
	if customer == nil {
		return "", errors.New("unknown customer")
	}
	if err := deliver(customer.Webhook, result); err != nil {
		return "", err
	}
	idNumber := "0000000000000"
	failed := CheckResult{Reference: result.Reference, Status: Block}
	return describe(result.Status) + submit(idNumber, result.Reference) + string(failed.Status), nil
}

func main() { fmt.Println(run("{}")) }
'''
PHP = '''<?php
declare(strict_types=1);
namespace Lab;

enum Status: string { case Clear = 'clear'; case Review = 'review'; case Block = 'block'; }

final readonly class CheckResult { public function __construct(public string $reference, public Status $status) {} }

final readonly class Customer { public function __construct(public string $webhook) {} }

final class Core {
    /** @var array<string, Customer> */
    private array $customers = [];

    private function findCustomer(string $reference): ?Customer { return $this->customers[$reference] ?? null; }

    private function describe(Status $status): string {
        return match ($status) {
            Status::Clear => 'passed',
            Status::Review => 'needs a person',
            Status::Block => 'failed',
        };
    }

    private function parseAnswer(string $text): CheckResult {
        $raw = json_decode($text, true, 16, JSON_THROW_ON_ERROR);
        if (!is_array($raw) || !is_string($raw['reference'] ?? null) || !is_string($raw['status'] ?? null)) {
            throw new \\RuntimeException('bad answer');
        }
        return new CheckResult(reference: $raw['reference'], status: Status::from($raw['status']));
    }

    #[\\NoDiscard]
    private function deliver(string $url, CheckResult $result): bool {
        $context = stream_context_create(['http' => ['method' => 'POST', 'content' => json_encode($result, JSON_THROW_ON_ERROR)]]);
        return file_get_contents($url, false, $context) !== false;
    }

    private function submit(string $idNumber, string $reference): string { return $reference . ':' . strlen($idNumber); }

    public function run(string $text): string {
        $result = $this->parseAnswer($text);
        $customer = $this->findCustomer($result->reference);
        if ($customer === null) { throw new \\RuntimeException('unknown customer'); }
        if (!$this->deliver($customer->webhook, $result)) { throw new \\RuntimeException('not delivered'); }
        $idNumber = '0000000000000';
        $failed = new CheckResult(reference: $result->reference, status: Status::Block);
        return $this->describe($result->status) . $this->submit($idNumber, $result->reference) . $failed->status->value;
    }
}
'''
N = ['misspelt field','forgotten status','missing customer not checked','ID number sent as a number','failed delivery ignored','required field left out','status that does not exist','ID number and reference swapped','provider answer not checked']
M = {
'ts': [("describe(result.status)","describe(result.statu)"),("    case 'review': return 'needs a person'\n",""),("  if (customer === undefined) throw new Error('unknown customer')\n",""),("const idNumber = '0000000000000'","const idNumber = 1234567890123"),("  await deliver(","  deliver("),("{ reference: result.reference, status: 'block' }","{ reference: result.reference }"),("status: 'block' }\n  return","status: 'blocked' }\n  return"),("submit(idNumber, result.reference)","submit(result.reference, idNumber)"),(TS[TS.index("  const raw: unknown"):TS.index("async function deliver")],"  return JSON.parse(text)\n}\n")],
'py': [("describe(result.status)","describe(result.statu)"),('        case "review":\n            return "needs a person"\n',""),('    if customer is None:\n        raise ValueError("unknown customer")\n',""),('id_number = "0000000000000"',"id_number = 1234567890123"),("    await deliver(","    deliver("),('CheckResult(reference=result.reference, status="block")',"CheckResult(reference=result.reference)"),('status="block")\n    return','status="blocked")\n    return'),("submit(id_number, result.reference)","submit(result.reference, id_number)"),(PY[PY.index("    raw: object"):PY.index("async def deliver")],"    raw = json.loads(text)\n    return CheckResult(reference=raw[\"reference\"], status=raw[\"status\"])\n\n")],
'go': [("describe(result.Status)","describe(result.Statu)"),('\tcase Review:\n\t\treturn "needs a person"\n',""),('\tif customer == nil {\n\t\treturn "", errors.New("unknown customer")\n\t}\n',""),('idNumber := "0000000000000"',"idNumber := 1234567890123"),('\tif err := deliver(customer.Webhook, result); err != nil {\n\t\treturn "", err\n\t}\n',"\tdeliver(customer.Webhook, result)\n"),("{Reference: result.Reference, Status: Block}","{Reference: result.Reference}"),("Status: Block}",'Status: "blocked"}'),("submit(idNumber, result.Reference)","submit(result.Reference, idNumber)"),('\tif result.Reference == "" || (result.Status != Clear && result.Status != Review && result.Status != Block) {\n\t\treturn result, errors.New("bad answer")\n\t}\n',"")],
'php': [("describe($result->status)","describe($result->statu)"),("            Status::Review => 'needs a person',\n",""),("        if ($customer === null) { throw new \\RuntimeException('unknown customer'); }\n",""),("$idNumber = '0000000000000'","$idNumber = 1234567890123"),("if (!$this->deliver($customer->webhook, $result)) { throw new \\RuntimeException('not delivered'); }","$this->deliver($customer->webhook, $result);"),("reference: $result->reference, status: Status::Block","reference: $result->reference"),("status: Status::Block)","status: Status::Blocked)"),("submit($idNumber, $result->reference)","submit($result->reference, $idNumber)"),("        if (!is_array($raw) || !is_string($raw['reference'] ?? null) || !is_string($raw['status'] ?? null)) {\n            throw new \\RuntimeException('bad answer');\n        }\n","")],
}
TOOLS = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'tools').resolve()
CASES = TOOLS / 'cases'
CLEAN = {'ts': TS, 'py': PY, 'go': GO, 'php': PHP}
cmd = json.loads((TOOLS / 'commands.json').read_text(encoding='utf-8'))
env = {**os.environ, 'PYTHONIOENCODING': 'utf-8', **cmd.get('env', {})}


def sh(args, cwd):
    r = subprocess.run([str(a) for a in args], cwd=cwd, env=env, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=100)
    return r.returncode, (r.stdout + r.stderr).strip()


def write(lang, name, src):
    d = CASES / f'{lang}-{name}'
    d.mkdir(parents=True, exist_ok=True)
    (d / {'ts': 'a.ts', 'py': 'a.py', 'go': 'main.go', 'php': 'a.php'}[lang]).write_text(src, encoding='utf-8')
    if lang == 'ts':
        options = {'strict': True, 'noEmit': True, 'target': 'es2023', 'module': 'nodenext', 'types': ['node'], 'typeRoots': [cmd['node_types']], 'skipLibCheck': True}
        (d / 'tsconfig.json').write_text(json.dumps({'compilerOptions': options, 'files': ['a.ts']}))
    if lang == 'go':
        (d / 'go.mod').write_text('module lab\n\ngo 1.27\n')
    return d


def check(job):
    lang, name, src = job
    d = write(lang, name, src)
    usual = {'ts': ['-p', d], 'py': ['--strict', '--no-incremental', '--cache-dir', d / 'cache', d / 'a.py'], 'go': ['vet', './...'],
             'php': ['analyse', '--level=max', '--no-progress', '--error-format=raw', '--debug', d / 'a.php']}[lang]
    code, text = sh([*cmd[lang], *usual], d)
    extra = sh(cmd[lang + '_extra'] + ([d / 'a.ts'] if lang == 'ts' else []), d)[0] if lang + '_extra' in cmd else code
    return code, extra, text


jobs = [(lang, 'clean', src) for lang, src in CLEAN.items()]
for lang, src in CLEAN.items():
    for i, (old, new) in enumerate(M[lang]):
        assert src.count(old) == 1, (lang, N[i])
        jobs.append((lang, str(i + 1), src.replace(old, new)))
with ThreadPoolExecutor(4) as pool:
    results = {(lang, name): r for (lang, name, _), r in zip(jobs, pool.map(check, jobs))}
for lang in CLEAN:
    code, extra, text = results[lang, 'clean']
    if code or extra:
        sys.exit(f'{lang}: the clean version fails, so its results would mean nothing\n{text[:900]}')
print('every clean version passes')
for i, name in enumerate(N):
    row = [results[lang, str(i + 1)] for lang in CLEAN]
    print(f'{i + 1} {name:32}', *(f"{lang}={'caught' if a else 'extra' if b else 'MISSED':7}" for lang, (a, b, _) in zip(CLEAN, row)))
for lang in CLEAN:
    r = [results[lang, str(i + 1)] for i in range(9)]
    print(f"{lang}: {sum(1 for a, _, _ in r if a)} of 9, with the extra linter {sum(1 for a, b, _ in r if a or b)} of 9")
