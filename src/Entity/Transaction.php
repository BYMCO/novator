<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'transactions')]
#[ORM\Index(columns: ['payment_intent_id'], name: 'idx_payment_intent')]
#[ORM\Index(columns: ['status'], name: 'idx_status')]
class Transaction
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'bigint')]
    private ?int $id = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'buyer_user_id', referencedColumnName: 'id', nullable: false)]
    private User $buyerUser;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'seller_user_id', referencedColumnName: 'id', nullable: false)]
    private User $sellerUser;

    #[ORM\Column(type: 'bigint')]
    private int $amountCents;

    #[ORM\Column(type: 'string', length: 50)]
    private string $transactionType;

    #[ORM\Column(type: 'string', length: 50, options: ['default' => 'pending'])]
    private string $status = 'pending';

    #[ORM\Column(type: 'string', length: 255, unique: true, nullable: true)]
    private ?string $paymentIntentId = null;

    #[ORM\Column(type: 'longtext', nullable: true)]
    private ?string $qrCodeData = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $description = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $updatedAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getBuyerUser(): User
    {
        return $this->buyerUser;
    }

    public function setBuyerUser(User $buyerUser): self
    {
        $this->buyerUser = $buyerUser;
        return $this;
    }

    public function getSellerUser(): User
    {
        return $this->sellerUser;
    }

    public function setSellerUser(User $sellerUser): self
    {
        $this->sellerUser = $sellerUser;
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

    public function getTransactionType(): string
    {
        return $this->transactionType;
    }

    public function setTransactionType(string $transactionType): self
    {
        $this->transactionType = $transactionType;
        return $this;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): self
    {
        $this->status = $status;
        $this->updatedAt = new \DateTimeImmutable();
        return $this;
    }

    public function getPaymentIntentId(): ?string
    {
        return $this->paymentIntentId;
    }

    public function setPaymentIntentId(?string $paymentIntentId): self
    {
        $this->paymentIntentId = $paymentIntentId;
        return $this;
    }

    public function getQrCodeData(): ?string
    {
        return $this->qrCodeData;
    }

    public function setQrCodeData(?string $qrCodeData): self
    {
        $this->qrCodeData = $qrCodeData;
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
