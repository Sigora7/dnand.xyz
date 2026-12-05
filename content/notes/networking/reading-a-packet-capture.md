---
title: Reading a packet capture without guessing
description: "A repeatable first pass through a capture: what to look at, in what order, and what the numbers can actually tell you."
date: 2026-11-05
tags: [networking, wireshark, troubleshooting, note/evergreen]
---

A capture is not an answer. It is a record of what one interface saw, with timestamps, and the fastest way to misuse it is to start scrolling. A better first pass:

## 1. Establish the question

“The connection is slow” is not a capture question. “Is the server retransmitting, or is the client not reading?” is. Write the question down before opening the file.

## 2. Check the capture point

- Which interface, in which direction?
- Is this before or after NAT?
- Are both endpoints on this segment, or only one?

A capture taken on the wrong side of a NAT or a tunnel can make a healthy connection look broken.

## 3. Look at the handshake

Filter the flow and read the first few packets:

```text
tcp.flags.syn == 1 || tcp.flags.ack == 1
```

- SYN → SYN/ACK → ACK tells you the path is at least bidirectional.
- The initial RTT is a useful baseline for everything that follows.
- Window scaling and MSS options explain later throughput limits.

## 4. Separate loss from delay

- **Retransmissions** suggest loss (or a very aggressive timeout).
- **Duplicate ACKs** suggest a missing segment and can trigger fast retransmit.
- **Zero-window** means the receiver is the bottleneck, not the network.
- Rising RTT with a stable cwnd suggests queueing, not loss.

`tcp.analysis.retransmission`, `tcp.analysis.duplicate_ack`, and `tcp.analysis.zero_window` are good starting filters. Read the sequence numbers around each event rather than trusting the flag alone.

## 5. Compare both endpoints

If you can capture on both sides, do. One-sided captures hide return-path loss, asymmetric routing, and middleboxes that rewrite the flow.

## The habit

End with a sentence that could be wrong: “The server retransmitted three times because the client’s receive window collapsed.” Then look for the evidence that would falsify it. That is faster than scrolling.

## Related

- [TCP congestion control](./tcp-congestion-control)
- [BGP Route Hijack Lab](/work/bgp-route-hijack-lab)
