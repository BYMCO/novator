<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'ledger_entries')]
#[ORM\Index(columns: ['debit_account_id'], name: 'idx_ledger_debit')]
#[ORM\Index(columns: ['credit_account_id'], name: 'idx_ledger_credit')]
#[ORM\Index(columns: ['created_at'], name: 'idx_ledger_created')]
class LedgerEntry
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'bigint')]
    private ?int $id = null;

    #[ORM\Column(type: 'bigint')]
    private int $transactionId;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'debit_account_id', referencedColumnName: 'id', nullable: false)]
    private Account $debitAccount;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'credit_account_id', referencedColumnName: 'id', nullable: false)]
    private Account $creditAccount;

    #[ORM\Column(type: 'bigint')]
    private int $amountCents;

    #[ORM\Column(type: 'string', length: 50)]
    private string $entryType;

    #[ORM\Column(type: 'string', length: 512, nullable: true)]
    private ?string $description = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $createdAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTransactionId(): int
    {
        return $this->transactionId;
    }

    public function setTransactionId(int $transactionId): self
    {
        $this->transactionId = $transactionId;
        return $this;
    }

    public function getDebitAccount(): Account
    {
        return $this->debitAccount;
    }

    public function setDebitAccount(Account $debitAccount): self
    {
        $this->debitAccount = $debitAccount;
        return $this;
    }

    public function getCreditAccount(): Account
    {
        return $this->creditAccount;
    }

    public function setCreditAccount(Account $creditAccount): self
    {
        $this->creditAccount = $creditAccount;
        return $this;
    }

    public function getAmountCents(): int
    {
        return $this->amountCents;
    }

    public function setAmountCents(int $amountCents): self
    {
        $this->amountCents = $amountCents;
        return $this;
    }

    public function getEntryType(): string
    {
        return $this->entryType;
    }

    public function setEntryType(string $entryType): self
    {
        $this->entryType = $entryType;
        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): self
    {
        $this->description = $description;
        return $this;
    }
}
