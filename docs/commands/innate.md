---
title: "/innate"
layout: default
---

[← Back to command list](../index.html)

# /innate

Shows the text of a spirit's or aspect's innate power.

## Usage

```
/innate <name>
```

## Options

| Option | Type   | Required | Description                        |
| ------ | ------ | -------- | ---------------------------------- |
| `name` | string | yes      | Innate power name (or part of it). |

Looks up an innate power by name - from a spirit's panel, or one an aspect adds or swaps in - and replies with its details (spirit, aspect, speed, range, target and each element threshold) as a JSON code block. Partial names and small typos find the closest match.
