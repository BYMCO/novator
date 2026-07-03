<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'credit_lines')]
class CreditLine
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'bigint')]
    private ?int $id = null;

    #[ORM\OneToOne]
    #[ORM\JoinColumn(name: 'user_id', referencedColumnName: 'id', nullable: false)]
    private User $user;

    #[ORM\Column(type: 'bigint')]
    private int $totalLimitCents;

    #[ORM\Column(type: 'bigint')]
    private int $availableCents;

    #[ORM\Column(type: 'integer', options: ['default' => 300])]
    private int $interestRateBps = 300;

    #[ORM\Column(type: 'boolean', options: ['default' => false])]
    private bool $isApproved = false;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'approved_by_user_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?User $approvedByUser = null;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $approvedAt = null;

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

    public function getUser(): User
    {
        return $this->user;
    }

    public function setUser(User $user): self
    {
        $this->user = $user;
        return $this;
    }

    public function getTotalLimitCents(): int
    {
        return $this->totalLimitCents;
    }

    public function setTotalLimitCents(int $totalLimitCents): self
    {
        $this->totalLimitCents = $totalLimitCents;
        return $this;
    }

    public function getAvailableCents(): int
    {
        return $this->availableCents;
    }

    public function setAvailableCents(int $availableCents): self
    {
        $this->availableCents = $availableCents;
        return $this;
    }

    public function getUsedCents(): int
    {
        return $this->totalLimitCents - $this->availableCents;
    }

    public function getInterestRateBps(): int
    {
        return $this->interestRateBps;
    }

    public function setInterestRateBps(int $interestRateBps): self
    {
        $this->interestRateBps = $interestRateBps;
        return $this;
    }

    public function isApproved(): bool
    {
        return $this->isApproved;
    }

    public function setIsApproved(bool $isApproved): self
    {
        $this->isApproved = $isApproved;
        return $this;
    }

    public function getApprovedByUser(): ?User
    {
        return $this->approvedByUser;
    }

    public function approve(User $approver): self
    {
        $this->isApproved = true;
        $this->approvedByUser = $approver;
        $this->approvedAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
        return $this;
    }
}
