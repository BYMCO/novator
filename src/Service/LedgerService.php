<?php

namespace App\Service;

use App\Entity\{Account, LedgerEntry, Transaction, User};
use Doctrine\ORM\EntityManagerInterface;

class LedgerService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
    ) {
    }

    /**
     * Create or get account for user and type
     */
    public function getOrCreateAccount(User $user, string $accountType): Account
    {
        $account = $this->entityManager->getRepository(Account::class)
            ->findOneBy(['user' => $user, 'accountType' => $accountType]);

        if (!$account) {
            $account = new Account();
            $account->setUser($user);
            $account->setAccountType($accountType);
            $this->entityManager->persist($account);
        }

        return $account;
    }

    /**
     * Record a double-entry transaction (append-only ledger)
     * Debits one account and credits another
     */
    public function recordLedgerEntry(
        Transaction $transaction,
        Account $debitAccount,
        Account $creditAccount,
        int $amountCents,
        string $entryType,
        string $description = null
    ): LedgerEntry {
        // Validate the transaction is in confirmed state
        if ($transaction->getStatus() !== 'confirmed') {
            throw new \InvalidArgumentException('Transaction must be confirmed before recording ledger entry');
        }

        // Create immutable ledger entry
        $entry = new LedgerEntry();
        $entry->setTransactionId($transaction->getId());
        $entry->setDebitAccount($debitAccount);
        $entry->setCreditAccount($creditAccount);
        $entry->setAmountCents($amountCents);
        $entry->setEntryType($entryType);
        $entry->setDescription($description);

        // Update account balances (audit trail via ledger history)
        $debitAccount->addBalance(-$amountCents);  // Debit reduces balance
        $creditAccount->addBalance($amountCents);   // Credit increases balance

        $this->entityManager->persist($entry);
        $this->entityManager->flush();

        return $entry;
    }

    /**
     * Record a barter transaction
     * Buyer's credit line is debited, seller's deposit is credited
     */
    public function recordBarterTransaction(
        User $buyerUser,
        User $sellerUser,
        int $amountCents,
        Transaction $transaction,
        string $description = null
    ): LedgerEntry {
        // Get buyer credit line account
        $buyerCreditAccount = $this->getOrCreateAccount($buyerUser, 'credit_line');

        // Get seller deposit account
        $sellerDepositAccount = $this->getOrCreateAccount($sellerUser, 'deposit');

        return $this->recordLedgerEntry(
            $transaction,
            $buyerCreditAccount,
            $sellerDepositAccount,
            $amountCents,
            'barter',
            $description
        );
    }

    /**
     * Get balance for an account
     */
    public function getBalance(Account $account): int
    {
        return $account->getBalanceCents();
    }

    /**
     * Get transaction history for a user
     */
    public function getUserTransactionHistory(User $user, int $limit = 50, int $offset = 0): array
    {
        return $this->entityManager->getRepository(Transaction::class)
            ->createQueryBuilder('t')
            ->where('t.buyerUser = :user OR t.sellerUser = :user')
            ->setParameter('user', $user)
            ->orderBy('t.createdAt', 'DESC')
            ->setMaxResults($limit)
            ->setFirstResult($offset)
            ->getQuery()
            ->getResult();
    }

    /**
     * Get ledger entries for an account (audit trail)
     */
    public function getAccountLedgerHistory(Account $account, int $limit = 100): array
    {
        return $this->entityManager->getRepository(LedgerEntry::class)
            ->createQueryBuilder('le')
            ->where('le.debitAccount = :account OR le.creditAccount = :account')
            ->setParameter('account', $account)
            ->orderBy('le.createdAt', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }
}
